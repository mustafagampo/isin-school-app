import { describe, expect, it } from "vitest";
import { parseFacebookPosts } from "../server/facebook";

describe("منشورات Facebook الخاصة بمدرسة إيسن", () => {
  it("يستخرج آخر ستة منشورات مع نوع الوسائط والرابط", () => {
    const data = Array.from({ length: 8 }, (_, index) => ({
      id: `page_${index}`,
      message: `منشور ${index}`,
      created_time: `2026-11-${String(index + 1).padStart(2, "0")}T10:00:00+0000`,
      full_picture: index % 2 === 0 ? `https://cdn.example.com/${index}.jpg` : undefined,
      permalink_url: `https://www.facebook.com/isin2020/posts/${index}`,
      attachments: { data: index % 2 === 1 ? [{ type: "video", media: { source: `https://cdn.example.com/${index}.mp4` } }] : [] },
    }));
    const posts = parseFacebookPosts({ data });
    expect(posts).toHaveLength(6);
    expect(posts[0]).toMatchObject({ id: "page_0", mediaType: "image" });
    expect(posts[1]).toMatchObject({ id: "page_1", mediaType: "video", mediaUrl: "https://cdn.example.com/1.mp4" });
  });
});
