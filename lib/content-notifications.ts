export type ContentNotification = { id: string; type: "news" | "gallery" | "update" | "push"; title: string; subtitle: string; route: string; imageUrl: string | null };
type NewsItem = { id: string; title: string; date: string; imageUrl: string | null };
type AlbumItem = { id: string; title: string; category: string; imageUrl: string | null };

export function buildContentNotifications(news: NewsItem[], albums: AlbumItem[]): ContentNotification[] {
  return [
    ...news.slice(0, 8).map((item) => ({ id: `news-${item.id}`, type: "news" as const, title: item.title, subtitle: item.date || "خبر جديد من مدرسة إيسن", route: `/news/${item.id}`, imageUrl: item.imageUrl })),
    ...albums.slice(0, 8).map((item) => ({ id: `gallery-${item.id}`, type: "gallery" as const, title: item.title, subtitle: `ألبوم صور جديد · ${item.category}`, route: `/gallery/${item.id}`, imageUrl: item.imageUrl })),
  ];
}

export function buildUpdateNotification(update: { version: string; title: string; message: string; releaseNotes?: string } | null): ContentNotification | null {
  if (!update) return null;
  return {
    id: `update-${update.version}`,
    type: "update",
    title: update.title,
    subtitle: update.releaseNotes?.trim() || update.message,
    route: "/(tabs)",
    imageUrl: null,
  };
}
