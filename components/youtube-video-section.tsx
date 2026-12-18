import { useResponsive } from "@/lib/responsive";
import { createElement, useState } from "react";
import { ActivityIndicator, Image, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { MaterialIcons } from "@/components/app-icon";
import { trpc } from "@/lib/trpc";
import { schoolColors } from "@/components/school-ui";
import type { YouTubeVideo } from "@/server/youtube";
import { SocialInteractions } from "@/components/social-interactions";
import { useAuth } from "@/hooks/use-auth";

export function YouTubeVideoSection({ interactionsEnabled = true }: { interactionsEnabled?: boolean }) {
  const { gridBasis } = useResponsive();
  const { user } = useAuth();
  const videos = trpc.school.youtubeVideos.useQuery(undefined, { staleTime: 1000 * 60 * 5, retry: 1 });
  const [selected, setSelected] = useState<YouTubeVideo | null>(null);

  if (videos.isLoading) {
    return <View style={styles.section}><View style={styles.heading}><Text style={styles.title}>أحدث فيديوهات المدرسة</Text></View><View style={styles.loading}><ActivityIndicator color={schoolColors.gold} /><Text style={styles.muted}>جاري تحميل أحدث الفيديوهات...</Text></View></View>;
  }

  if (!videos.data?.length) return null;

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <Text style={styles.title}>أحدث فيديوهات المدرسة</Text>
        <Text style={styles.caption}>آخر 6 فيديوهات من قناتنا على YouTube</Text>
      </View>
      {selected ? <EmbeddedYouTubeVideo video={selected} onClose={() => setSelected(null)} /> : null}
      <View style={styles.grid}>
        {videos.data.map((video) => (
          <View key={video.id} style={[styles.cardColumn, { flexBasis: gridBasis }]}><Pressable accessibilityRole="button" accessibilityLabel={`تشغيل ${video.title}`} onPress={() => setSelected(video)} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
            <View style={styles.thumbnailWrap}><Image source={{ uri: video.thumbnailUrl }} style={styles.thumbnail} /><View style={styles.play}><MaterialIcons name="play-arrow" size={22} color={schoolColors.onGold} /></View></View>
            <Text numberOfLines={2} style={styles.videoTitle}>{video.title}</Text><Text style={styles.date}>{formatDate(video.publishedAt)}</Text>
          </Pressable><SocialInteractions platform="youtube" targetId={video.id} enabled={interactionsEnabled} user={user} /></View>
        ))}
      </View>
    </View>
  );
}

// YouTube (errors 152/153) rejects embeds that have no valid website origin/referrer.
const EMBED_ORIGIN = "https://isinschools.org";

function EmbeddedYouTubeVideo({ video, onClose }: { video: YouTubeVideo; onClose: () => void }) {
  const source = `https://www.youtube.com/embed/${video.id}?rel=0&playsinline=1&hl=ar&enablejsapi=1&origin=${encodeURIComponent(EMBED_ORIGIN)}&widget_referrer=${encodeURIComponent(EMBED_ORIGIN)}`;
  const html = `<!doctype html><html lang="ar"><head><meta name="viewport" content="width=device-width,initial-scale=1"/><style>html,body{margin:0;background:#000;height:100%;overflow:hidden}iframe{border:0;width:100%;height:100%}</style></head><body><iframe src="${source}" title="${escapeHtml(video.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;
  const openExternal = () => void Linking.openURL(`https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`);
  return (
    <View style={styles.playerCard}>
      <View style={styles.playerHeader}>
        <Text numberOfLines={2} style={styles.playerTitle}>{video.title}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="إغلاق الفيديو" onPress={onClose} style={styles.close}><MaterialIcons name="close" size={20} color={schoolColors.white} /></Pressable>
      </View>
      <View style={styles.playerFrame}>
        {Platform.OS === "web"
          ? createElement("iframe", { src: source, title: video.title, allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share", allowFullScreen: true, referrerPolicy: "strict-origin-when-cross-origin", style: styles.iframe })
          : <WebView source={{ html, baseUrl: `${EMBED_ORIGIN}/` }} originWhitelist={["*"]} allowsFullscreenVideo javaScriptEnabled domStorageEnabled mediaPlaybackRequiresUserAction={false} thirdPartyCookiesEnabled setSupportMultipleWindows={false} style={styles.webview} />}
      </View>
      <Pressable accessibilityRole="button" onPress={openExternal} style={({ pressed }) => [styles.externalButton, pressed && styles.pressed]}><MaterialIcons name="open-in-new" size={17} color={schoolColors.gold} /><Text style={styles.externalText}>إذا لم يعمل الفيديو، شاهده على YouTube</Text></Pressable>
    </View>
  );
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] ?? character);
}

function formatDate(value: string) {
  if (!value) return "من قناة المدرسة";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "من قناة المدرسة";
  return new Intl.DateTimeFormat("ar-IQ", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

const styles = StyleSheet.create({
  section: { gap: 12, marginTop: 28 },
  heading: { alignItems: "flex-end", gap: 3 },
  title: { color: schoolColors.gold, fontSize: 20, fontWeight: "900", textAlign: "left" },
  caption: { color: schoolColors.muted, fontSize: 11, fontWeight: "700", textAlign: "left" },
  loading: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 18, borderWidth: 1, gap: 8, padding: 24 },
  muted: { color: schoolColors.muted, fontSize: 12, textAlign: "center" },
  grid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 10 },
  cardColumn: { flexBasis: "48%", flexGrow: 1 },
  card: { backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 17, borderWidth: 1, overflow: "hidden", paddingBottom: 10 },
  thumbnailWrap: { height: 108, position: "relative", width: "100%" },
  thumbnail: { height: "100%", width: "100%" },
  play: { alignItems: "center", backgroundColor: schoolColors.gold, borderRadius: 22, bottom: 8, height: 36, justifyContent: "center", left: 8, position: "absolute", width: 36 },
  videoTitle: { color: schoolColors.white, fontSize: 12, fontWeight: "900", lineHeight: 18, marginHorizontal: 10, marginTop: 8, minHeight: 36, textAlign: "left" },
  date: { color: schoolColors.muted, fontSize: 10, marginHorizontal: 10, marginTop: 4, textAlign: "left" },
  playerCard: { backgroundColor: schoolColors.surface, borderColor: schoolColors.gold, borderRadius: 18, borderWidth: 1, overflow: "hidden" },
  playerHeader: { alignItems: "center", flexDirection: "row-reverse", gap: 8, justifyContent: "space-between", minHeight: 48, paddingHorizontal: 12 },
  playerTitle: { color: schoolColors.white, flex: 1, fontSize: 13, fontWeight: "900", textAlign: "left" },
  close: { alignItems: "center", height: 34, justifyContent: "center", width: 34 },
  playerFrame: { backgroundColor: "#000", aspectRatio: 16 / 9, width: "100%" },
  webview: { flex: 1 },
  iframe: { borderWidth: 0, height: "100%", width: "100%" } as unknown as object,
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  externalButton: { alignItems: "center", flexDirection: "row-reverse", gap: 6, justifyContent: "center", minHeight: 42, paddingHorizontal: 10 },
  externalText: { color: schoolColors.gold, fontSize: 11, fontWeight: "800" },
});
