import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { schoolColors } from "@/components/school-ui";
import { useSchoolColors, useSchoolStyles } from "@/lib/school-theme";

export function SubmissionSuccessModal({ visible, title, message, onClose }: { visible: boolean; title: string; message: string; onClose: () => void }) {
  const styles = useSchoolStyles(baseStyles);
  const colors = useSchoolColors();
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}><View style={styles.overlay}><View accessibilityRole="alert" style={styles.card}><View style={styles.iconWrap}><MaterialIcons name="check-circle" size={54} color={colors.green} /></View><Text style={styles.title}>{title}</Text><Text style={styles.message}>{message}</Text><Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.button, pressed && styles.pressed]}><MaterialIcons name="home" size={20} color={colors.onGold} /><Text style={styles.buttonText}>حسنًا، العودة للرئيسية</Text></Pressable></View></View></Modal>;
}

const baseStyles = StyleSheet.create({ overlay: { alignItems: "center", backgroundColor: "rgba(2,12,27,0.58)", flex: 1, justifyContent: "center", padding: 24 }, card: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 26, borderWidth: 1, gap: 12, maxWidth: 420, padding: 24, width: "100%" }, iconWrap: { alignItems: "center", backgroundColor: schoolColors.paleGold, borderRadius: 999, height: 90, justifyContent: "center", width: 90 }, title: { color: schoolColors.ink, fontSize: 20, fontWeight: "900", textAlign: "center" }, message: { color: schoolColors.muted, fontSize: 13, lineHeight: 22, textAlign: "center" }, button: { alignItems: "center", alignSelf: "stretch", backgroundColor: schoolColors.gold, borderRadius: 15, flexDirection: "row-reverse", gap: 8, justifyContent: "center", marginTop: 7, minHeight: 52, paddingHorizontal: 14 }, buttonText: { color: schoolColors.onGold, fontSize: 14, fontWeight: "900" }, pressed: { opacity: 0.8, transform: [{ scale: 0.985 }] } });
