const CHANNEL_ID = "UC-oybW-k-T0wGoumDS1lnlA";
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const CHANNEL_URL = "https://www.youtube.com/@isin.school";

export type YouTubeVideo = {
  id: string;
  title: string;
  publishedAt: string;
  thumbnailUrl: string;
};

let cachedVideos: { expiresAt: number; videos: YouTubeVideo[] } | null = null;

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

function readTag(entry: string, tag: string) {
  const match = entry.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? decodeXml(match[1]) : "";
}

export function parseYouTubeFeed(xml: string): YouTubeVideo[] {
  return Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/gi))
    .map((match) => {
      const entry = match[1];
      const id = readTag(entry, "yt:videoId");
      const title = readTag(entry, "media:title") || "فيديو من مدرسة إيسن";
      const publishedAt = readTag(entry, "published");
      return id ? { id, title, publishedAt, thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } : null;
    })
    .filter((video): video is YouTubeVideo => Boolean(video))
    .slice(0, 6);
}

function decodeJsonText(value: string) {
  try { return JSON.parse(`"${value.replace(/"/g, "\\\"")}"`) as string; } catch { return value.replace(/\\u([0-9a-f]{4})/gi, (_, code) => String.fromCharCode(Number.parseInt(code, 16))).replace(/\\n/g, " "); }
}

export function parseYouTubeChannelHtml(html: string): YouTubeVideo[] {
  const results: YouTubeVideo[] = [];
  const seen = new Set<string>();
  const pattern = /"videoRenderer":\{"videoId":"([^"]+)"[\s\S]*?"title":\{"runs":\[\{"text":"((?:\\.|[^"\\])*)"/g;
  for (const match of html.matchAll(pattern)) {
    const id = match[1];
    if (seen.has(id)) continue;
    seen.add(id);
    const start = match.index ?? 0;
    const chunk = html.slice(start, start + 5000);
    const published = chunk.match(/"publishedTimeText":\{"simpleText":"((?:\\.|[^"\\])*)"/);
    results.push({ id, title: decodeJsonText(match[2]) || "فيديو من مدرسة إيسن", publishedAt: published ? decodeJsonText(published[1]) : "", thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` });
    if (results.length === 6) break;
  }
  return results;
}

export function extractYouTubeVideoIds(html: string) {
  return [...new Set(Array.from(html.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g), (match) => match[1]))].slice(0, 6);
}

async function enrichChannelVideos(ids: string[]) {
  return Promise.all(ids.map(async (id) => {
    try {
      const response = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`, { signal: AbortSignal.timeout(8_000), headers: { Accept: "application/json" } });
      if (response.ok) {
        const data = await response.json() as { title?: string };
        return { id, title: data.title || "فيديو من مدرسة إيسن", publishedAt: "", thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
      }
    } catch { /* Keep a usable fallback title. */ }
    return { id, title: "فيديو من مدرسة إيسن", publishedAt: "", thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
  }));
}

export async function getLatestYouTubeVideos() {
  if (cachedVideos && cachedVideos.expiresAt > Date.now()) return cachedVideos.videos;
  let videos: YouTubeVideo[] = [];
  try {
    const response = await fetch(FEED_URL, { signal: AbortSignal.timeout(12_000), headers: { Accept: "application/atom+xml" } });
    if (response.ok) videos = parseYouTubeFeed(await response.text());
  } catch { /* The channel page fallback below handles RSS outages. */ }
  if (!videos.length) {
    const response = await fetch(CHANNEL_URL, { signal: AbortSignal.timeout(15_000), headers: { Accept: "text/html", "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36" } });
    if (!response.ok) throw new Error(`YouTube channel returned ${response.status}`);
    const channelHtml = await response.text();
    videos = parseYouTubeChannelHtml(channelHtml);
    if (!videos.length) videos = await enrichChannelVideos(extractYouTubeVideoIds(channelHtml));
  }
  cachedVideos = { expiresAt: Date.now() + 5 * 60 * 1000, videos };
  return videos;
}
