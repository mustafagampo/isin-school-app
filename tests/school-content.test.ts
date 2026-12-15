import { describe, expect, it } from "vitest";
import { parseAlbumHtml, parseGalleryHtml, parseNewsDetailHtml, parseNewsHtml } from "../lib/school-content";

describe("مدخلات محتوى مدرسة إيسن", () => {
  it("يستخرج الأخبار والهوية والصورة من صفحة الأخبار", () => {
    const items = parseNewsHtml('<a href="news_single.php?id=10"><img src="uploads/news/a.jpg"><h4>خبر تجريبي</h4><span>2026-06-20 10:00</span></a>');
    expect(items).toEqual([{ id: "10", title: "خبر تجريبي", date: "2026-06-20 10:00", imageUrl: "https://isinschools.org/uploads/news/a.jpg" }]);
  });

  it("يستخرج الألبومات وصور الألبوم ويستبعد شعار الموقع", () => {
    const albums = parseGalleryHtml('<a href="gallery_album.php?id=20"><img src="uploads/gallery/cover.jpg"><h4>الصف الأول</h4>الأنشطة والفعاليات</a>');
    expect(albums[0]).toMatchObject({ id: "20", title: "الصف الأول", category: "الأنشطة والفعاليات" });
    const album = parseAlbumHtml("20", '<h2>📸 الصف الأول</h2><img src="images/logo.png"><img src="uploads/gallery/one.jpg"><img src="uploads/gallery/two.jpg">');
    expect(album.images).toEqual(["https://isinschools.org/uploads/gallery/one.jpg", "https://isinschools.org/uploads/gallery/two.jpg"]);
  });

  it("يمنح صورة المقالة الأصلية الأولوية على صورة التعريف العامة", () => {
    const detail = parseNewsDetailHtml("10", '<h1>مدرسة إيسن الإبتدائية</h1><main><img src="images/logo.png"><img src="uploads/news/original.jpg"><h1>عنوان الخبر الحقيقي</h1><div>📅 تاريخ النشر: 2026-06-20 10:00 👤 المصدر: الإدارة العامة</div><p>نص الخبر.</p></main><meta property="og:image" content="images/logo.png">');
    expect(detail).toMatchObject({ id: "10", title: "عنوان الخبر الحقيقي", date: "2026-06-20 10:00", source: "الإدارة العامة", imageUrl: "https://isinschools.org/uploads/news/original.jpg" });
    expect(detail.body).toContain("نص الخبر");
    expect(detail.body).not.toContain("تاريخ النشر");
  });
});
