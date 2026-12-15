import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
import { VideoView, useVideoPlayer } from "expo-video";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import { schoolColors } from "@/components/school-ui";
import { SocialInteractions } from "@/components/social-interactions";
import type { FacebookPost } from "@/server/facebook";

export function FacebookPostSection({ interactionsEnabled = true }: { interactionsEnabled?: boolean }) {
  const posts = trpc.school.facebookPosts.useQuery(undefined, { staleTime: 1000 * 60 * 5, retry: 1 });
  const { user } = useAuth();
  if (posts.isLoading) return <View style={styles.section}><Text style={styles.title}>أحدث منشورات المدرسة على Facebook</Text><View style={styles.loading}><ActivityIndicator color={schoolColors.gold} /><Text style={styles.muted}>جاري تحميل منشورات المدرسة...</Text></View></View>;
  if (!posts.data?.length) return null;
  return <View style={styles.section}><View style={styles.heading}><Text style={styles.title}>أحدث منشورات المدرسة على Facebook</Text><Text style={styles.caption}>آخر 6 منشورات من صفحة مدرسة إيسن</Text></View><View style={styles.list}>{posts.data.map((post) => <FacebookPostCard key={post.id} post={post} interactionsEnabled={interactionsEnabled} user={user} />)}</View></View>;
}

function FacebookPostCard({ post, interactionsEnabled, user }: { post: FacebookPost; interactionsEnabled: boolean; user: ReturnType<typeof useAuth>["user"] }) {
  return <View style={styles.card}>{post.mediaType === "video" && post.mediaUrl ? <FacebookVideo uri={post.mediaUrl} /> : post.imageUrl ? <Image source={{ uri: post.imageUrl }} style={styles.image} resizeMode="cover" /> : null}<View style={styles.copy}>{post.message ? <Text style={styles.message}>{post.message}</Text> : <Text style={styles.messageMuted}>منشور من صفحة مدرسة إيسن</Text>}<Text style={styles.date}>{formatDate(post.createdAt)}</Text></View><SocialInteractions platform="facebook" targetId={post.id} enabled={interactionsEnabled} user={user} /></View>;
}

function FacebookVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri);
  return <View style={styles.videoFrame}><VideoView player={player} style={styles.video} nativeControls allowsFullscreen allowsPictureInPicture /></View>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "منشور حديث" : new Intl.DateTimeFormat("ar-IQ", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

const styles = StyleSheet.create({
  section: { gap: 12, marginTop: 28 },
  heading: { alignItems: "flex-end", gap: 3 },
  title: { color: schoolColors.gold, fontSize: 20, fontWeight: "900", textAlign: "right" },
  caption: { color: schoolColors.muted, fontSize: 11, fontWeight: "700", textAlign: "right" },
  loading: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 18, borderWidth: 1, gap: 8, padding: 24 },
  muted: { color: schoolColors.muted, fontSize: 12, textAlign: "center" },
  list: { gap: 12 },
  card: { backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 18, borderWidth: 1, overflow: "hidden", padding: 11 },
  image: { borderRadius: 13, height: 190, width: "100%" },
  videoFrame: { backgroundColor: "#000", borderRadius: 13, height: 210, overflow: "hidden", width: "100%" },
  video: { flex: 1 },
  copy: { gap: 4, paddingHorizontal: 3, paddingTop: 9 },
  message: { color: schoolColors.white, fontSize: 13, lineHeight: 21, textAlign: "right" },
  messageMuted: { color: schoolColors.muted, fontSize: 12, textAlign: "right" },
  date: { color: schoolColors.muted, fontSize: 10, textAlign: "right" },
});
