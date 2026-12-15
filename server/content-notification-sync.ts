import { getAlbums, getNews } from "../lib/school-content";
import { getLatestYouTubeVideos } from "./youtube";
import { appendNotificationLog, getPushSyncState, listDevicePushTokens, savePushSyncState } from "./db";
import { sendSchoolBroadcast } from "./push-notifications";

export async function syncContentNotifications() {
  const previous = await getPushSyncState();
  const [news, albums, videos] = await Promise.all([getNews(), getAlbums(), getLatestYouTubeVideos().catch(() => [])]);
  const current = { newsIds: news.slice(0, 50).map((item) => item.id), albumIds: albums.slice(0, 50).map((item) => item.id), videoIds: videos.slice(0, 50).map((item) => item.id) };
  await savePushSyncState(current);
  if (!previous) return { sent: 0, initialized: true, discovered: { news: 0, albums: 0, videos: 0 } };
  const newNews = news.filter((item) => !previous.newsIds.includes(item.id));
  const newAlbums = albums.filter((item) => !previous.albumIds.includes(item.id));
  const newVideos = videos.filter((item) => !previous.videoIds.includes(item.id));
  const tokens = await listDevicePushTokens();
  if (!tokens.length) return { sent: 0, initialized: false, discovered: { news: newNews.length, albums: newAlbums.length, videos: newVideos.length } };
  const notifications = [
    ...(newNews[0] ? [{ body: `خبر جديد: ${newNews[0].title}`, url: `/news/${newNews[0].id}`, imageUrl: newNews[0].imageUrl ?? undefined }] : []),
    ...(newAlbums[0] ? [{ body: `ألبوم صور جديد: ${newAlbums[0].title}`, url: `/gallery/${newAlbums[0].id}`, imageUrl: newAlbums[0].imageUrl ?? undefined }] : []),
    ...(newVideos[0] ? [{ body: `فيديو جديد على قناة المدرسة: ${newVideos[0].title}`, url: "/(tabs)", imageUrl: newVideos[0].thumbnailUrl }] : []),
  ];
  let sent = 0;
  for (const notification of notifications) {
    const result = await sendSchoolBroadcast(tokens.map((item) => item.expoPushToken), notification);
    sent += result.accepted;
    await appendNotificationLog({ source: "automatic", body: notification.body, imageUrl: notification.imageUrl ?? null, url: notification.url || "/(tabs)", total: result.total, accepted: result.accepted, failed: result.failed });
  }
  return { sent, initialized: false, discovered: { news: newNews.length, albums: newAlbums.length, videos: newVideos.length } };
}
