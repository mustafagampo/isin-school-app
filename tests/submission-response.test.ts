import { describe, expect, it } from "vitest";

import { parseSubmissionResponse } from "../lib/submission-response";

describe("parseSubmissionResponse", () => {
  it("accepts a successful JSON response", async () => {
    const result = await parseSubmissionResponse(
      new Response(JSON.stringify({ status: "success", message: "تم الاستلام" }), { status: 200 }),
      "تم الإرسال",
    );

    expect(result).toEqual({ status: "success", message: "تم الاستلام" });
  });

  it("accepts a successful HTML confirmation page", async () => {
    const result = await parseSubmissionResponse(
      new Response("<html><body><h1>تم استلام الطلب بنجاح</h1></body></html>", { status: 200 }),
      "تم الإرسال",
    );

    expect(result).toEqual({ status: "success", message: "تم الإرسال" });
  });

  it("surfaces an API failure message", async () => {
    await expect(
      parseSubmissionResponse(
        new Response(JSON.stringify({ status: "error", message: "البيانات غير مكتملة" }), { status: 422 }),
        "تعذر الإرسال",
      ),
    ).rejects.toThrow("البيانات غير مكتملة");
  });

  it("rejects an HTML error response", async () => {
    await expect(
      parseSubmissionResponse(new Response("<html><body>error: invalid request</body></html>", { status: 200 }), "تعذر الإرسال"),
    ).rejects.toThrow("تعذر الإرسال");
  });
});
