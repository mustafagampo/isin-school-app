import { useSchoolColors } from "@/lib/school-theme";
import { useState } from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { MaterialIcons } from "@/components/app-icon";
import type { User } from "@/lib/_core/auth";
import { startOAuthLogin } from "@/constants/oauth";
import { trpc } from "@/lib/trpc";
import { schoolColors } from "@/components/school-ui";

export function SocialInteractions({ platform, targetId, enabled, user }: { platform: "youtube" | "facebook"; targetId: string; enabled: boolean; user: User | null }) { const palette = useSchoolColors();
  const [body, setBody] = useState("");
  const [commentsVisible, setCommentsVisible] = useState(false);
  const [loginModalVisible, setLoginModalVisible] = useState(false);
  const interactions = trpc.social.interactions.useQuery({ platform, targetIds: [targetId] }, { enabled, staleTime: 60_000 });
  const like = trpc.social.like.useMutation({ onSuccess: () => void interactions.refetch() });
  const comment = trpc.social.comment.useMutation({ onSuccess: () => { setBody(""); void interactions.refetch(); } });
  if (!enabled) return null;
  const likes = interactions.data?.likes.filter((item) => item.targetId === targetId) ?? [];
  const comments = interactions.data?.comments.filter((item) => item.targetId === targetId) ?? [];
  const liked = Boolean(user && likes.some((item) => item.userId === user.id));
  const requireLogin = () => setLoginModalVisible(true);
  const loginWithGoogle = () => { setLoginModalVisible(false); void startOAuthLogin(); };
  const submitComment = () => {
    if (!user) return requireLogin();
    if (!body.trim()) return;
    comment.mutate({ platform, targetId, body: body.trim() });
  };
  return <View style={styles.wrap}>
    <View style={styles.actions}>
      <Pressable accessibilityRole="button" onPress={() => user ? like.mutate({ platform, targetId }) : requireLogin()} disabled={like.isPending} style={({ pressed }) => [styles.likeButton, pressed && styles.pressed]}><MaterialIcons name={liked ? "favorite" : "favorite-border"} size={18} color={liked ? schoolColors.red : schoolColors.gold} /><Text style={styles.count}>{likes.length}</Text><Text style={styles.actionText}>إعجاب</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setCommentsVisible(true)} style={({ pressed }) => [styles.commentButton, pressed && styles.pressed]}><MaterialIcons name="chat-bubble-outline" size={17} color={schoolColors.gold} /><Text style={styles.commentCount}>تعليق</Text><Text style={styles.commentNumber}>({comments.length})</Text></Pressable>
    </View>
    {interactions.isLoading ? <ActivityIndicator color={schoolColors.gold} size="small" /> : null}
    <Modal visible={commentsVisible} transparent animationType="slide" onRequestClose={() => setCommentsVisible(false)}><View style={styles.modalBackdrop}><View style={styles.commentsModal}><View style={styles.modalHeader}><View><Text style={styles.modalTitle}>التعليقات</Text><Text style={styles.modalSubtitle}>{comments.length} تعليق على هذا المنشور</Text></View><Pressable accessibilityRole="button" accessibilityLabel="إغلاق التعليقات" onPress={() => setCommentsVisible(false)} style={styles.modalClose}><MaterialIcons name="close" size={20} color={schoolColors.white} /></Pressable></View><View style={styles.commentsList}>{comments.length ? comments.map((item) => <View key={item.id} style={styles.comment}><Text style={styles.author}>{item.userName}</Text><Text style={styles.body}>{item.body}</Text>{item.parentId ? <Text style={styles.reply}>رد الإدارة</Text> : null}</View>) : <Text style={styles.emptyComments}>لا توجد تعليقات بعد. كن أول من يعلّق.</Text>}</View>{user ? <View style={styles.composer}><TextInput autoFocus value={body} onChangeText={setBody} placeholder="اكتب تعليقك..." placeholderTextColor={palette.placeholder} multiline style={styles.input} textAlign="right" /><Pressable accessibilityRole="button" onPress={submitComment} disabled={comment.isPending} style={({ pressed }) => [styles.send, pressed && styles.pressed]}><MaterialIcons name="send" size={18} color={schoolColors.onGold} /></Pressable></View> : <Pressable accessibilityRole="button" accessibilityLabel="تسجيل دخول حساب Google" onPress={requireLogin} style={({ pressed }) => [styles.googleButton, pressed && styles.pressed]}><FontAwesome name="google" size={18} color="#4285F4" /><Text style={styles.googleButtonText}>سجّل الدخول للتعليق باستخدام Google</Text></Pressable>}</View></View></Modal>
    <Modal visible={loginModalVisible} transparent animationType="fade" onRequestClose={() => setLoginModalVisible(false)}><View style={styles.modalBackdrop}><View style={styles.loginModal}><View style={styles.googleBadge}><FontAwesome name="google" size={25} color="#4285F4" /></View><Text style={styles.modalTitle}>سجّل دخولك للتعليق</Text><Text style={styles.modalText}>استخدم حساب Google حتى يظهر اسمك مع تعليقك داخل التطبيق.</Text><Pressable accessibilityRole="button" onPress={loginWithGoogle} style={({ pressed }) => [styles.googleButton, pressed && styles.pressed]}><FontAwesome name="google" size={18} color="#4285F4" /><Text style={styles.googleButtonText}>المتابعة باستخدام Google</Text></Pressable><Pressable accessibilityRole="button" onPress={() => setLoginModalVisible(false)} style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}><Text style={styles.cancelText}>إلغاء</Text></Pressable></View></View></Modal>
  </View>;
}

const styles = StyleSheet.create({
  wrap: { borderTopColor: schoolColors.border, borderTopWidth: 1, gap: 7, marginTop: 9, paddingTop: 9 },
  actions: { alignItems: "center", flexDirection: "row-reverse", gap: 15, justifyContent: "flex-start" },
  likeButton: { alignItems: "center", flexDirection: "row-reverse", gap: 4, minHeight: 30 },
  actionText: { color: schoolColors.muted, fontSize: 10, fontWeight: "800" },
  count: { color: schoolColors.white, fontSize: 11, fontWeight: "900" },
  commentButton: { alignItems: "center", flexDirection: "row-reverse", gap: 4, minHeight: 30 },
  commentCount: { color: schoolColors.gold, fontSize: 10, fontWeight: "800" },
  commentNumber: { color: schoolColors.muted, fontSize: 10, fontWeight: "700" },
  comment: { backgroundColor: schoolColors.canvas, borderRadius: 10, gap: 2, paddingHorizontal: 9, paddingVertical: 6 },
  author: { color: schoolColors.gold, fontSize: 10, fontWeight: "900", textAlign: "left" },
  body: { color: schoolColors.white, fontSize: 11, lineHeight: 17, textAlign: "left" },
  reply: { color: schoolColors.muted, fontSize: 9, textAlign: "left" },
  commentsModal: { backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 24, borderWidth: 1, maxHeight: "78%", padding: 18, width: "100%" },
  modalHeader: { alignItems: "center", flexDirection: "row-reverse", justifyContent: "space-between", marginBottom: 14 },
  modalSubtitle: { color: schoolColors.muted, fontSize: 10, marginTop: 3, textAlign: "left" },
  modalClose: { alignItems: "center", backgroundColor: schoolColors.canvas, borderRadius: 17, height: 34, justifyContent: "center", width: 34 },
  commentsList: { gap: 8, maxHeight: 300 },
  emptyComments: { color: schoolColors.muted, fontSize: 12, paddingVertical: 24, textAlign: "center" },
  composer: { alignItems: "flex-end", flexDirection: "row-reverse", gap: 6, marginTop: 14 },
  input: { backgroundColor: schoolColors.canvas, borderColor: schoolColors.border, borderRadius: 11, borderWidth: 1, color: schoolColors.white, flex: 1, fontSize: 11, maxHeight: 68, minHeight: 38, paddingHorizontal: 9, paddingVertical: 7 },
  loginComposer: { alignItems: "center", alignSelf: "flex-end", backgroundColor: schoolColors.canvas, borderColor: schoolColors.border, borderRadius: 9, borderWidth: 1, height: 38, justifyContent: "center", width: 48 },
  modalBackdrop: { alignItems: "center", backgroundColor: "rgba(0,0,0,0.64)", flex: 1, justifyContent: "center", padding: 24 },
  loginModal: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 24, borderWidth: 1, gap: 12, maxWidth: 360, padding: 24, width: "100%" },
  googleBadge: { alignItems: "center", backgroundColor: schoolColors.canvas, borderRadius: 22, height: 54, justifyContent: "center", width: 54 },
  modalTitle: { color: schoolColors.white, fontSize: 17, fontWeight: "900", textAlign: "center" },
  modalText: { color: schoolColors.muted, fontSize: 12, lineHeight: 19, textAlign: "center" },
  googleButton: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 12, flexDirection: "row-reverse", gap: 9, justifyContent: "center", minHeight: 46, marginTop: 14, paddingHorizontal: 16, width: "100%" },
  googleButtonText: { color: "#202124", fontSize: 12, fontWeight: "800" },
  cancelButton: { minHeight: 32, justifyContent: "center", paddingHorizontal: 16 },
  cancelText: { color: schoolColors.muted, fontSize: 11, fontWeight: "800" },
  send: { alignItems: "center", backgroundColor: schoolColors.gold, borderRadius: 11, height: 38, justifyContent: "center", width: 38 },
  pressed: { opacity: 0.72 },
});
