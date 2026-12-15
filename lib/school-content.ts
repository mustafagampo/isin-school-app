export type SchoolNews = {
  id: string;
  title: string;
  date: string;
  imageUrl: string | null;
};

export type GalleryAlbum = {
  id: string;
  title: string;
  category: string;
  imageUrl: string | null;
};

export type NewsDetail = SchoolNews & {
  body: string;
  source: string;
};

export type AlbumDetail = {
  id: string;
  title: string;
  category: string;
  images: string[];
};

export type RegistrationStatus = "open" | "closed" | "unknown";

const SITE_URL = "https://isinschools.org";

function decodeHtml(value: string) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripHtml(value: string) {
  return decodeHtml(value.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " "));
}

function assetUrl(source: string | undefined) {
  if (!source) return null;
  if (/^https?:\/\//i.test(source)) return source;
  return `${SITE_URL}/${source.replace(/^\.\.\//, "").replace(/^\//, "")}`;
}

function readTagAttribute(tag: string, name: string) {
  return tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`, "i"))?.[1];
}

function isDecorativeImage(source: string) {
  return /(?:^|\/)(?:logo|favicon|form_bg|background|icon|banner)[^/]*\.(?:png|jpe?g|webp|svg)$/i.test(source);
}

function extractNewsImage(html: string) {
  const images = Array.from(html.matchAll(/<img\b[^>]*>/gi))
    .map((match) => readTagAttribute(match[0], "src"))
    .filter((source): source is string => Boolean(source));
  const articleImage = images.find((source) => /(?:^|\/)uploads\/news\//i.test(source))
    ?? images.find((source) => !isDecorativeImage(source));
  if (articleImage) return assetUrl(articleImage);

  const ogImage = Array.from(html.matchAll(/<meta\b[^>]*>/gi))
    .map((match) => match[0])
    .find((tag) => readTagAttribute(tag, "property")?.toLowerCase() === "og:image");
  return assetUrl(ogImage ? readTagAttribute(ogImage, "content") : undefined);
}

function extractNewsSource(html: string) {
  const source = html.match(/المصدر\s*:\s*([^<\r\n]+)/i)?.[1];
  return stripHtml(source ?? "") || "الإدارة العامة";
}

function escapeForRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function parseNewsHtml(html: string): SchoolNews[] {
  const items: SchoolNews[] = [];
  const seen = new Set<string>();
  const anchorPattern = /<a\s+[^>]*href=["'](?:\.\/)?news_single\.php\?id=([^"'&]+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;

  for (const match of html.matchAll(anchorPattern)) {
    const id = match[1];
    if (seen.has(id)) continue;
    const chunk = match[2];
    const titleMatch = chunk.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i);
    const imageMatch = chunk.match(/<img[^>]+src=["']([^"']+)["']/i);
    const allText = stripHtml(chunk);
    const dateMatch = allText.match(/\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2})?/);
    const title = stripHtml(titleMatch?.[1] ?? allText.replace(dateMatch?.[0] ?? "", "").replace(/إقرأ المزيد.*/i, ""));
    if (!title) continue;
    seen.add(id);
    items.push({ id, title, date: dateMatch?.[0] ?? "", imageUrl: assetUrl(imageMatch?.[1]) });
  }
  return items;
}

export function parseGalleryHtml(html: string): GalleryAlbum[] {
  const items: GalleryAlbum[] = [];
  const seen = new Set<string>();
  const anchorPattern = /<a\s+[^>]*href=["'](?:\.\/)?gallery_album\.php\?id=([^"'&]+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;

  for (const match of html.matchAll(anchorPattern)) {
    const id = match[1];
    if (seen.has(id)) continue;
    const chunk = match[2];
    const heading = chunk.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i);
    const image = chunk.match(/<img[^>]+src=["']([^"']+)["']/i);
    const text = stripHtml(chunk);
    const title = stripHtml(heading?.[1] ?? text.replace(/فتح الألبوم.*/i, ""));
    if (!title) continue;
    const category = text.match(/(الأنشطة والفعاليات|الصفوف والمختبرات|حفلات وتكريم)/)?.[1] ?? "معرض المدرسة";
    seen.add(id);
    items.push({ id, title, category, imageUrl: assetUrl(image?.[1]) });
  }
  return items;
}

function extractArticleBody(html: string, date: string, source: string) {
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html;
  const withoutNav = main
    .replace(/<header[\s\S]*?<\/header>/gi, "")
    .replace(/<footer[\s\S]*?<\/footer>/gi, "")
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/gi, "")
    .replace(/<a[^>]*>\s*←\s*العودة[\s\S]*?<\/a>/gi, "");
  const metadata = date
    ? new RegExp(`(?:📅\\s*)?(?:تاريخ النشر\\s*:\\s*)?${escapeForRegExp(date)}\\s*(?:👤\\s*)?(?:المصدر\\s*:\\s*)?${escapeForRegExp(source)}`, "i")
    : null;
  return stripHtml(withoutNav).replace(metadata ?? /$^/, "").trim();
}

async function getPage(path: string) {
  const response = await fetch(`${SITE_URL}/${path}`, {
    headers: { "User-Agent": "IsinSchoolAndroid/1.0 (content reader)" },
  });
  if (!response.ok) throw new Error(`تعذر الوصول إلى المحتوى (${response.status})`);
  return response.text();
}

export async function getNews() {
  return parseNewsHtml(await getPage("news.php"));
}

export async function getAlbums() {
  return parseGalleryHtml(await getPage("gallery.php"));
}

export function parseNewsDetailHtml(id: string, html: string): NewsDetail {
  const title = Array.from(html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi))
    .map((match) => stripHtml(match[1]))
    .find((candidate) => candidate && !/مدرسة إيسن|isin elementary school/i.test(candidate)) ?? "خبر المدرسة";
  const date = stripHtml(html).match(/\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2})?/)?.[0] ?? "";
  const source = extractNewsSource(html);
  return { id, title, date, source, imageUrl: extractNewsImage(html), body: extractArticleBody(html, date, source) };
}

export async function getNewsDetail(id: string): Promise<NewsDetail> {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("معرّف الخبر غير صالح");
  return parseNewsDetailHtml(id, await getPage(`news_single.php?id=${encodeURIComponent(id)}`));
}

export function parseAlbumHtml(id: string, html: string): AlbumDetail {
  const title = stripHtml(html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1] ?? "ألبوم الصور").replace(/^📸\s*/, "");
  const category = stripHtml(html).match(/(الأنشطة والفعاليات|الصفوف والمختبرات|حفلات وتكريم)/)?.[1] ?? "معرض المدرسة";
  const imagePattern = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  const images = Array.from(html.matchAll(imagePattern))
    .map((match) => assetUrl(match[1]))
    .filter((image): image is string => Boolean(image))
    .filter((image) => !/images\/logo\.png|form_bg\.png/i.test(image));
  return { id, title, category, images: [...new Set(images)] };
}

export async function getAlbumDetail(id: string): Promise<AlbumDetail> {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("معرّف الألبوم غير صالح");
  return parseAlbumHtml(id, await getPage(`gallery_album.php?id=${encodeURIComponent(id)}`));
}

export async function getRegistrationStatus(): Promise<RegistrationStatus> {
  try {
    const response = await fetch(`${SITE_URL}/check_status.php`);
    if (!response.ok) return "unknown";
    const payload = (await response.json()) as { status?: string };
    return payload.status === "closed" ? "closed" : "open";
  } catch {
    return "unknown";
  }
}
