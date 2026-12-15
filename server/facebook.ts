const GRAPH_VERSION = "v26.0";
const PAGE_ID = process.env.FACEBOOK_PAGE_ID ?? "isin2020";
const PAGE_TOKEN = process.env.FACEBOOK_PAGE_ACCESS_TOKEN ?? "";

export type FacebookPost = {
  id: string;
  message: string;
  createdAt: string;
  imageUrl: string | null;
  mediaUrl: string | null;
  mediaType: "image" | "video" | null;
  permalinkUrl: string;
};

let cachedPosts: { expiresAt: number; posts: FacebookPost[] } | null = null;

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function readMedia(post: Record<string, unknown>) {
  const attachments = post.attachments as { data?: unknown[] } | undefined;
  const first = (attachments?.data?.[0] ?? {}) as Record<string, unknown>;
  const media = (first.media ?? {}) as Record<string, unknown>;
  const image = (media.image ?? {}) as Record<string, unknown>;
  const type = text(first.type);
  const imageUrl = text(image.src) || text(post.full_picture) || null;
  const mediaUrl = text(media.source) || null;
  const mediaType = type.includes("video") && mediaUrl ? "video" : imageUrl ? "image" : null;
  return { imageUrl, mediaUrl, mediaType } as const;
}

export function parseFacebookPosts(payload: unknown): FacebookPost[] {
  const data = (payload as { data?: unknown[] })?.data;
  if (!Array.isArray(data)) return [];
  return data
    .map((raw) => {
      const post = (raw ?? {}) as Record<string, unknown>;
      const id = text(post.id);
      if (!id) return null;
      const media = readMedia(post);
      return {
        id,
        message: text(post.message),
        createdAt: text(post.created_time),
        imageUrl: media.imageUrl,
        mediaUrl: media.mediaUrl,
        mediaType: media.mediaType,
        permalinkUrl: text(post.permalink_url) || `https://www.facebook.com/${PAGE_ID}/posts/${id.split("_").pop() ?? ""}`,
      } satisfies FacebookPost;
    })
    .filter((post): post is FacebookPost => Boolean(post))
    .slice(0, 6);
}

export async function getLatestFacebookPosts() {
  if (cachedPosts && cachedPosts.expiresAt > Date.now()) return cachedPosts.posts;
  if (!PAGE_TOKEN) return [];
  const fields = "id,message,created_time,full_picture,permalink_url,attachments{media,type,target}";
  const url = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(PAGE_ID)}/feed`);
  url.searchParams.set("fields", fields);
  url.searchParams.set("limit", "6");
  url.searchParams.set("access_token", PAGE_TOKEN);
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error(`Facebook Graph API returned ${response.status}`);
  const posts = parseFacebookPosts(await response.json());
  cachedPosts = { expiresAt: Date.now() + 5 * 60 * 1000, posts };
  return posts;
}
