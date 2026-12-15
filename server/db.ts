import { and, count, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { albumViews, appContentSettings, devicePushTokens, InsertDevicePushToken, InsertSocialComment, InsertUser, socialComments, socialLikes, users } from "../drizzle/schema";
import { DEFAULT_APP_CONTENT, type EditableAppContent } from "../shared/app-content";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function upsertDevicePushToken(token: Pick<InsertDevicePushToken, "expoPushToken" | "platform">) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة بيانات الإشعارات غير متاحة حاليًا");
  await db.insert(devicePushTokens).values(token).onDuplicateKeyUpdate({
    set: { platform: token.platform, updatedAt: new Date() },
  });
}

export async function listDevicePushTokens() {
  const db = await getDb();
  if (!db) throw new Error("قاعدة بيانات الإشعارات غير متاحة حاليًا");
  return db.select({ expoPushToken: devicePushTokens.expoPushToken }).from(devicePushTokens);
}

const APP_CONTENT_KEY = "school-app-content";
const PUSH_SYNC_STATE_KEY = "school-push-sync-state";

function parseAppContent(raw: string | null | undefined): EditableAppContent {
  if (!raw) return { ...DEFAULT_APP_CONTENT };
  try {
    const parsed = JSON.parse(raw) as Partial<EditableAppContent>;
    return { ...DEFAULT_APP_CONTENT, ...parsed };
  } catch {
    return { ...DEFAULT_APP_CONTENT };
  }
}

export async function getAppContent(): Promise<EditableAppContent> {
  const db = await getDb();
  if (!db) return { ...DEFAULT_APP_CONTENT };
  const result = await db.select().from(appContentSettings).where(eq(appContentSettings.key, APP_CONTENT_KEY)).limit(1);
  return parseAppContent(result[0]?.content);
}

export async function saveAppContent(content: EditableAppContent): Promise<EditableAppContent> {
  const db = await getDb();
  if (!db) throw new Error("قاعدة بيانات لوحة التحكم غير متاحة حاليًا.");
  const normalized = { ...DEFAULT_APP_CONTENT, ...content };
  await db.insert(appContentSettings).values({ key: APP_CONTENT_KEY, content: JSON.stringify(normalized) }).onDuplicateKeyUpdate({ set: { content: JSON.stringify(normalized), updatedAt: new Date() } });
  return normalized;
}

export type PushSyncState = { newsIds: string[]; albumIds: string[]; videoIds: string[] };
export type NotificationLog = { id: string; source: "admin" | "automatic"; body: string; imageUrl: string | null; url: string; sentAt: string; total: number; accepted: number; failed: number };

const NOTIFICATION_LOG_KEY = "school-notification-log";

export async function listNotificationLogs(): Promise<NotificationLog[]> {
  const db = await getDb();
  if (!db) return [];
  const result = await db.select().from(appContentSettings).where(eq(appContentSettings.key, NOTIFICATION_LOG_KEY)).limit(1);
  if (!result[0]?.content) return [];
  try {
    const parsed = JSON.parse(result[0].content) as unknown;
    return Array.isArray(parsed) ? parsed as NotificationLog[] : [];
  } catch {
    return [];
  }
}

export async function appendNotificationLog(log: Omit<NotificationLog, "id" | "sentAt">) {
  const db = await getDb();
  if (!db) return;
  const current = await listNotificationLogs();
  const next: NotificationLog[] = [{ ...log, id: `notification-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, sentAt: new Date().toISOString() }, ...current].slice(0, 100);
  await db.insert(appContentSettings).values({ key: NOTIFICATION_LOG_KEY, content: JSON.stringify(next) }).onDuplicateKeyUpdate({ set: { content: JSON.stringify(next), updatedAt: new Date() } });
}

export async function getPushSyncState(): Promise<PushSyncState | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(appContentSettings).where(eq(appContentSettings.key, PUSH_SYNC_STATE_KEY)).limit(1);
  if (!result[0]?.content) return null;
  try {
    return JSON.parse(result[0].content) as PushSyncState;
  } catch {
    return null;
  }
}

export async function savePushSyncState(state: PushSyncState) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة بيانات الإشعارات غير متاحة حاليًا");
  await db.insert(appContentSettings).values({ key: PUSH_SYNC_STATE_KEY, content: JSON.stringify(state) }).onDuplicateKeyUpdate({ set: { content: JSON.stringify(state), updatedAt: new Date() } });
}

export type SocialPlatform = "youtube" | "facebook";

export async function listSocialInteractions(platform: SocialPlatform, targetIds: string[], userId?: number) {
  const db = await getDb();
  if (!db || !targetIds.length) return { comments: [], likes: [] };
  const comments = await db.select().from(socialComments).where(eq(socialComments.platform, platform)).orderBy(desc(socialComments.createdAt));
  const likes = await db.select().from(socialLikes).where(eq(socialLikes.platform, platform));
  const allowed = new Set(targetIds);
  return {
    comments: comments.filter((item) => allowed.has(item.targetId)),
    likes: likes.filter((item) => allowed.has(item.targetId)).map((item) => ({ ...item, likedByMe: userId ? item.userId === userId : false })),
  };
}

export async function toggleSocialLike(platform: SocialPlatform, targetId: string, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة بيانات التفاعل غير متاحة حاليًا");
  const existing = await db.select({ id: socialLikes.id }).from(socialLikes).where(and(eq(socialLikes.platform, platform), eq(socialLikes.targetId, targetId), eq(socialLikes.userId, userId))).limit(1);
  if (existing[0]) {
    await db.delete(socialLikes).where(eq(socialLikes.id, existing[0].id));
    return false;
  }
  await db.insert(socialLikes).values({ platform, targetId, userId });
  return true;
}

export async function createSocialComment(comment: InsertSocialComment) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة بيانات التعليقات غير متاحة حاليًا");
  await db.insert(socialComments).values(comment);
  const result = await db.select().from(socialComments).where(eq(socialComments.id, comment.id)).limit(1);
  return result[0];
}

export async function deleteSocialComment(id: string) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة بيانات التعليقات غير متاحة حاليًا");
  await db.delete(socialComments).where(eq(socialComments.id, id));
}

export async function listAllSocialComments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(socialComments).orderBy(desc(socialComments.createdAt));
}

export async function getAlbumViewCount(albumId: string) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ total: count() }).from(albumViews).where(eq(albumViews.albumId, albumId));
  return Number(result[0]?.total ?? 0);
}

export async function recordAlbumView(albumId: string) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة بيانات مشاهدات الألبوم غير متاحة حاليًا");
  await db.insert(albumViews).values({ albumId });
  return getAlbumViewCount(albumId);
}
