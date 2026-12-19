import { useQuery } from "@tanstack/react-query";
import { trpc } from "@/lib/trpc";
import { getAlbumDetail, getAlbums, getNews, getNewsDetail } from "@/lib/school-content";

type Result<T> = { data: T | undefined; isLoading: boolean; isError: boolean };

/**
 * يدمج نتيجة السيرفر مع جلب مباشر من موقع المدرسة.
 * الطلبان ينطلقان معًا ويُعرض أسرعهما، فلا ينتظر المستخدم سيرفرًا بطيئًا أو متوقفًا.
 */
function merge<T>(server: { data?: T; isLoading: boolean; isError: boolean }, direct: { data?: T; isLoading: boolean; isError: boolean }): Result<T> {
  const data = server.data ?? direct.data;
  return {
    data,
    isLoading: data === undefined && (server.isLoading || direct.isLoading) && !(server.isError && direct.isError),
    isError: data === undefined && server.isError && direct.isError,
  };
}

const direct = { retry: 1, retryDelay: 800 } as const;

export function useSchoolNews(staleTime = 1000 * 60 * 5) {
  const server = trpc.school.news.useQuery(undefined, { staleTime, retry: 0 });
  const fallback = useQuery({ queryKey: ["direct", "news"], queryFn: getNews, staleTime, ...direct });
  return merge(server, fallback);
}

export function useSchoolAlbums(staleTime = 1000 * 60 * 10) {
  const server = trpc.school.albums.useQuery(undefined, { staleTime, retry: 0 });
  const fallback = useQuery({ queryKey: ["direct", "albums"], queryFn: getAlbums, staleTime, ...direct });
  return merge(server, fallback);
}

export function useSchoolNewsDetail(id: string) {
  const server = trpc.school.newsDetail.useQuery({ id }, { enabled: Boolean(id), retry: 0 });
  const fallback = useQuery({ queryKey: ["direct", "news-detail", id], queryFn: () => getNewsDetail(id), enabled: Boolean(id), ...direct });
  return merge(server, fallback);
}

export function useSchoolAlbumDetail(id: string) {
  const server = trpc.school.albumDetail.useQuery({ id }, { enabled: Boolean(id), retry: 0 });
  const fallback = useQuery({ queryKey: ["direct", "album-detail", id], queryFn: () => getAlbumDetail(id), enabled: Boolean(id), ...direct });
  return merge(server, fallback);
}
