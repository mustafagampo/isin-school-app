import { MaterialIcons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { BackButton, BrandMark, PrimaryButton, SchoolHeader, schoolColors, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { getAdminDashboardUrl, openAdminDashboard } from "@/lib/admin-dashboard-url";
import { useAppContent } from "@/lib/app-content-provider";
import { useSchoolColors, useSchoolStyles } from "@/lib/school-theme";

export default function AdminScreen() {
  const { content } = useAppContent();
  const styles = useSchoolStyles(baseStyles); const colors = useSchoolColors();
  const openDashboard = () => {
    void openAdminDashboard();
  };

  return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}><SchoolHeader title={content.adminHeaderTitle || "لوحة الإدارة"} subtitle="إدارة التطبيق عبر رابط ويب آمن" action={<BackButton />} /><View style={styles.hero}><BrandMark size={82} /><Text style={styles.heroTitle}>لوحة تحكم الإدارة</Text><Text style={styles.heroText}>افتح لوحة الويب من المتصفح لإدارة محتوى التطبيق، البنرات، الإشعارات، والإصدارات مركزيًا دون الحاجة إلى إصدار تطبيق جديد.</Text></View><SectionCard style={styles.card}><View style={styles.lock}><MaterialIcons name="language" size={29} color={colors.onGold} /></View><Text style={styles.cardTitle}>الإدارة من رابط خارجي</Text><Text style={styles.cardText}>سيتم فتح لوحة الإدارة في المتصفح. الدخول محمي بحساب Google الإداري المعتمد، ولا تُخزن كلمة مرور داخل التطبيق.</Text><PrimaryButton label="فتح لوحة الإدارة في المتصفح" icon="open-in-new" onPress={openDashboard} /><View style={styles.urlBox}><MaterialIcons name="link" size={17} color={schoolColors.gold} /><Text style={styles.urlText}>{getAdminDashboardUrl()}</Text></View></SectionCard><Text style={styles.hint}>إذا لم يكن حسابك مخولًا، سيظهر لك تنبيه واضح داخل صفحة لوحة الإدارة.</Text></ScrollView></ScreenContainer>;
}

const baseStyles = StyleSheet.create({ content: { gap: 14, paddingBottom: 122, paddingTop: 14 }, hero: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 25, borderWidth: 1, gap: 10, padding: 25 }, heroTitle: { color: schoolColors.white, fontSize: 21, fontWeight: "900" }, heroText: { color: schoolColors.muted, fontSize: 12, lineHeight: 20, textAlign: "center" }, card: { alignItems: "center", gap: 13, padding: 24 }, lock: { alignItems: "center", backgroundColor: schoolColors.gold, borderRadius: 25, height: 54, justifyContent: "center", width: 54 }, cardTitle: { color: schoolColors.ink, fontSize: 19, fontWeight: "900", textAlign: "center" }, cardText: { color: schoolColors.muted, fontSize: 13, lineHeight: 21, textAlign: "center" }, urlBox: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 12, flexDirection: "row-reverse", gap: 7, maxWidth: "100%", paddingHorizontal: 10, paddingVertical: 9 }, urlText: { color: schoolColors.muted, flexShrink: 1, fontSize: 10, textAlign: "left" }, hint: { color: schoolColors.muted, fontSize: 11, lineHeight: 19, paddingHorizontal: 10, textAlign: "center" } });
