import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getAlbumDetail, getAlbums, getNews, getNewsDetail, getRegistrationStatus } from "../lib/school-content";
import { appendNotificationLog, createSocialComment, deleteSocialComment, getAlbumViewCount, getAppContent, listAllSocialComments, listDevicePushTokens, listNotificationLogs, listSocialInteractions, recordAlbumView, saveAppContent, toggleSocialLike, upsertDevicePushToken } from "./db";
import { storagePut } from "./storage";
import { notifyOwner } from "./_core/notification";
import { DEFAULT_APP_CONTENT } from "../shared/app-content";
import { sendSchoolBroadcast } from "./push-notifications";
import { parseSubmissionResponse } from "../lib/submission-response";
import { getLatestYouTubeVideos } from "./youtube";
import { syncContentNotifications } from "./content-notification-sync";
import { getLatestFacebookPosts } from "./facebook";

const optionalContentKeys = new Set(["googlePlayUpdateUrl", "directDownloadUpdateUrl"]);
const appContentSchema = z.object(Object.fromEntries(Object.keys(DEFAULT_APP_CONTENT).map((key) => [key, /^banner[1-3](ImageUrl|Title|Subtitle|Route)$/.test(key) || optionalContentKeys.has(key) ? z.string().trim().max(1000) : z.string().trim().min(1).max(1000)])) as Record<keyof typeof DEFAULT_APP_CONTENT, z.ZodString>);
const bannerUploadSchema = z.object({ base64: z.string().min(8).max(8_000_000), mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]) });
const BANNER_MAX_BYTES = 5 * 1024 * 1024;

function absoluteStorageUrl(request: { protocol: string; headers: Record<string, string | string[] | undefined>; get: (name: string) => string | undefined }, path: string) {
  const forwardedProtocol = request.headers["x-forwarded-proto"];
  const protocol = (Array.isArray(forwardedProtocol) ? forwardedProtocol[0] : forwardedProtocol)?.split(",")[0]?.trim() || request.protocol;
  const host = request.get("host");
  return host ? new URL(path, `${protocol}://${host}`).toString() : path;
}

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  appContent: router({
    get: publicProcedure.query(() => getAppContent()),
    uploadBanner: adminProcedure.input(bannerUploadSchema).mutation(async ({ input, ctx }) => {
      const image = Buffer.from(input.base64, "base64");
      if (!image.length || image.length > BANNER_MAX_BYTES) throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "حجم صورة البنر يجب ألا يتجاوز 5 ميغابايت." });
      const extension = input.mimeType === "image/png" ? "png" : input.mimeType === "image/webp" ? "webp" : "jpg";
      const stored = await storagePut(`school-app/banners/banner-${Date.now()}.${extension}`, image, input.mimeType);
      return { url: absoluteStorageUrl(ctx.req, stored.url) };
    }),
    update: adminProcedure.input(z.object({ content: appContentSchema })).mutation(async ({ input }) => {
      const previous = await getAppContent();
      const content = await saveAppContent(input.content);
      let notificationSent = false;
      try {
        notificationSent = await notifyOwner({ title: "تم نشر تحديث مركزي لتطبيق مدرسة إيسن", content: "تم نشر تعديل للنصوص أو البنرات من لوحة التحكم. افتح لوحة التحكم لمراجعة المحتوى المنشور." });
      } catch (error) {
        console.warn("[AppContent] The content update was saved but the owner notification was not sent:", error);
      }
      const publishedNewVersion = content.updateEnabled !== "false" && content.latestAppVersion !== previous.latestAppVersion && Boolean(content.directDownloadUpdateUrl || content.googlePlayUpdateUrl);
      if (publishedNewVersion) {
        try {
          const tokens = await listDevicePushTokens();
          if (tokens.length) {
            const result = await sendSchoolBroadcast(tokens.map((item) => item.expoPushToken), { body: `${content.updateTitle} الإصدار ${content.latestAppVersion}. ${content.updateMessage}`, url: "/(tabs)" });
            await appendNotificationLog({ source: "automatic", body: `${content.updateTitle} الإصدار ${content.latestAppVersion}. ${content.updateMessage}`, imageUrl: null, url: "/(tabs)", total: result.total, accepted: result.accepted, failed: result.failed });
          }
        } catch (error) {
          console.warn("[AppContent] The update was saved but the device notification was not sent:", error);
        }
      }
      return { content, notificationSent, updateNotificationSent: publishedNewVersion };
    }),
    notificationLog: adminProcedure.query(() => listNotificationLogs()),
    sendNotification: adminProcedure.input(z.object({ body: z.string().trim().min(1, "اكتب نص الإشعار أولًا.").max(900), imageUrl: z.string().url().max(1000).optional(), url: z.string().max(300).optional() })).mutation(async ({ input }) => {
      const tokens = await listDevicePushTokens();
      if (!tokens.length) return { total: 0, accepted: 0, failed: 0, message: "لا يوجد هاتف مسجل لاستقبال الإشعارات بعد. افتح النسخة المبنية من التطبيق على هاتف، ووافق على إذن الإشعارات عند ظهوره، ثم أعد فتح التطبيق مرة واحدة قبل محاولة الإرسال." };
      const result = await sendSchoolBroadcast(tokens.map((item) => item.expoPushToken), input);
      await appendNotificationLog({ source: "admin", body: input.body, imageUrl: input.imageUrl ?? null, url: input.url || "/(tabs)", total: result.total, accepted: result.accepted, failed: result.failed });
      return { ...result, message: result.failed ? `تم إرسال الإشعار إلى ${result.accepted} جهاز، وتعذر قبول ${result.failed} جهاز.` : `تم إرسال الإشعار إلى ${result.accepted} جهاز.` };
    }),
  }),

  school: router({
    news: publicProcedure.query(() => getNews()),
    youtubeVideos: publicProcedure.query(() => getLatestYouTubeVideos()),
    facebookPosts: publicProcedure.query(() => getLatestFacebookPosts()),
    albums: publicProcedure.query(() => getAlbums()),
    syncContentNotifications: publicProcedure.mutation(() => syncContentNotifications()),
    albumDetail: publicProcedure
      .input(z.object({ id: z.string().min(1).max(128) }))
      .query(({ input }) => getAlbumDetail(input.id)),
    albumViews: publicProcedure
      .input(z.object({ albumId: z.string().min(1).max(128) }))
      .query(({ input }) => getAlbumViewCount(input.albumId)),
    recordAlbumView: publicProcedure
      .input(z.object({ albumId: z.string().min(1).max(128) }))
      .mutation(({ input }) => recordAlbumView(input.albumId)),
    newsDetail: publicProcedure
      .input(z.object({ id: z.string().min(1).max(128) }))
      .query(({ input }) => getNewsDetail(input.id)),
    registrationStatus: publicProcedure.query(() => getRegistrationStatus()),
    sendSupport: publicProcedure
      .input(z.object({ subject: z.string().trim().min(3).max(180), email: z.string().trim().max(254), phone: z.string().trim().min(8).max(24), message: z.string().trim().min(10).max(5000) }))
      .mutation(async ({ input }) => {
        try {
          const response = await fetch("https://isinschools.org/send_support.php", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...input, email: input.email || "no-email@isinschools.org" }) });
          const result = await parseSubmissionResponse(response, "تم إرسال رسالتك إلى الدعم الفني بنجاح.");
          return { message: result.message };
        } catch (error) {
          throw new TRPCError({ code: "BAD_REQUEST", message: error instanceof Error ? error.message : "تعذر إرسال رسالة الدعم الآن." });
        }
      }),
    registerPushToken: publicProcedure
      .input(z.object({ expoPushToken: z.string().regex(/^ExponentPushToken\[.+\]$|^ExpoPushToken\[.+\]$/, "رمز الإشعار غير صالح"), platform: z.enum(["android", "ios"]) }))
      .mutation(({ input }) => upsertDevicePushToken(input)),
  }),

  social: router({
    interactions: publicProcedure.input(z.object({ platform: z.enum(["youtube", "facebook"]), targetIds: z.array(z.string().min(1).max(255)).max(20) })).query(({ input, ctx }) => listSocialInteractions(input.platform, input.targetIds, ctx.user?.id)),
    adminComments: adminProcedure.query(() => listAllSocialComments()),
    like: protectedProcedure.input(z.object({ platform: z.enum(["youtube", "facebook"]), targetId: z.string().min(1).max(255) })).mutation(async ({ input, ctx }) => ({ liked: await toggleSocialLike(input.platform, input.targetId, ctx.user.id) })),
    comment: protectedProcedure.input(z.object({ platform: z.enum(["youtube", "facebook"]), targetId: z.string().min(1).max(255), parentId: z.string().max(64).optional(), body: z.string().trim().min(1, "اكتب التعليق أولًا.").max(1000) })).mutation(({ input, ctx }) => createSocialComment({ id: `comment-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, platform: input.platform, targetId: input.targetId, parentId: input.parentId ?? null, userId: ctx.user.id, userName: ctx.user.name || ctx.user.email || "مستخدم Google", userEmail: ctx.user.email ?? null, body: input.body })),
    deleteComment: adminProcedure.input(z.object({ id: z.string().min(1).max(64) })).mutation(({ input }) => deleteSocialComment(input.id).then(() => ({ success: true }))),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
