export type PreloadAlbum = { id: string; imageUrl: string | null };
export type PreloadAlbumDetail = { images: string[] };

type GalleryPreloadOptions = {
  albums: PreloadAlbum[];
  fetchDetail: (id: string) => Promise<PreloadAlbumDetail>;
  prefetchImages: (urls: string[]) => Promise<unknown>;
  shouldContinue: () => boolean;
  concurrency?: number;
  imageBatchSize?: number;
};

/** Warm gallery cache in small, bounded batches without blocking the initial interface. */
export async function preloadGalleryAlbums({ albums, fetchDetail, prefetchImages, shouldContinue, concurrency = 2, imageBatchSize = 6 }: GalleryPreloadOptions) {
  const covers = albums.flatMap((album) => album.imageUrl ? [album.imageUrl] : []);
  if (covers.length && shouldContinue()) await prefetchImages(covers).catch(() => undefined);

  let nextIndex = 0;
  const worker = async () => {
    while (shouldContinue()) {
      const album = albums[nextIndex++];
      if (!album) return;
      try {
        const detail = await fetchDetail(album.id);
        if (!shouldContinue()) return;
        for (let index = 0; index < detail.images.length && shouldContinue(); index += imageBatchSize) {
          await prefetchImages(detail.images.slice(index, index + imageBatchSize)).catch(() => undefined);
        }
      } catch {
        // A single unavailable album should not stop the rest of the warmup queue.
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(Math.max(concurrency, 1), albums.length) }, worker));
}
