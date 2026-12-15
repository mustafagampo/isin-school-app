import { describe, expect, it } from "vitest";
import { extractYouTubeVideoIds, parseYouTubeChannelHtml, parseYouTubeFeed } from "../server/youtube";

describe("فيديوهات قناة مدرسة إيسن", () => {
  it("يستخرج الفيديوهات بترتيب الخلاصة ويحدها إلى ستة", () => {
    const entries = Array.from({ length: 8 }, (_, index) => `<entry><yt:videoId>video-${index}</yt:videoId><media:title><![CDATA[فيديو ${index}]]></media:title><published>2026-11-0${index + 1}T10:00:00Z</published></entry>`).join("");
    const videos = parseYouTubeFeed(`<feed>${entries}</feed>`);
    expect(videos).toHaveLength(6);
    expect(videos[0]).toMatchObject({ id: "video-0", title: "فيديو 0" });
    expect(videos[5]?.thumbnailUrl).toContain("video-5");
  });

  it("يستخرج آخر ستة معرفات من صيغة صفحة القناة الحديثة", () => {
    const html = Array.from({ length: 8 }, (_, index) => `{"videoId":"${String(index).padStart(11, "v")}"}`).join("");
    expect(extractYouTubeVideoIds(html)).toHaveLength(6);
    expect(parseYouTubeChannelHtml(html)).toHaveLength(0);
  });
});
