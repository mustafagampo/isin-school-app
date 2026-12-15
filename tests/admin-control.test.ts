import { describe, expect, it } from "vitest";
import { appRouter } from "../server/routers";
import type { TrpcContext } from "../server/_core/context";
import { isAuthorizedAdmin } from "../server/admin-control";
import { DEFAULT_APP_CONTENT } from "../shared/app-content";

function createPublicContext(): TrpcContext {
  return { req: {} as TrpcContext["req"], res: {} as TrpcContext["res"], user: null };
}

describe("حماية لوحة التحكم المركزية", () => {
  it("يسمح فقط ببريد Google المصرح به", () => {
    expect(isAuthorizedAdmin({ email: "mememood@gmail.com" })).toBe(true);
    expect(isAuthorizedAdmin({ email: "other@gmail.com" })).toBe(false);
    expect(isAuthorizedAdmin({ email: null })).toBe(false);
  });

  it("يرفض تحديث المحتوى من جلسة غير موثقة", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.appContent.update({ content: { ...DEFAULT_APP_CONTENT } })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
