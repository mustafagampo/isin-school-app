import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@/components/app-icon";
import { BackButton, BrandMark, SchoolHeader, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useSchoolColors } from "@/lib/school-theme";

const DEVELOPER_WHATSAPP = "https://wa.me/9647817207894";

export default function AboutScreen() {
  const router = useRouter();
  const colors = useSchoolColors();
  return (
    <ScreenContainer className="px-4">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SchoolHeader title="حول التطبيق" subtitle="مدرسة إيسن الابتدائية الأهلية" action={<BackButton />} />
        <SectionCard style={styles.hero}>
          <BrandMark size={84} />
          <Text style={[styles.appName, { color: colors.ink }]}>تطبيق مدرسة إيسن</Text>
          <Text style={[styles.appText, { color: colors.muted }]}>منصة واحدة تجمع أخبار المدرسة والمعرض والاستمارات الإلكترونية وخدمات النقل والتوظيف والتواصل مع الإدارة.</Text>
        </SectionCard>

        <Text style={[styles.group, { color: colors.muted }]}>التطوير</Text>
        <SectionCard style={styles.developer}>
          <View style={[styles.devIcon, { backgroundColor: colors.paleBlue }]}><MaterialIcons name="code" size={26} color={colors.gold} /></View>
          <View style={styles.devCopy}>
            <Text style={[styles.devLabel, { color: colors.muted }]}>تصميم وتطوير</Text>
            <Text style={[styles.devName, { color: colors.ink }]}>شركة سومر تك</Text>
            <Text style={[styles.devText, { color: colors.muted }]}>حلول رقمية وتطوير مواقع وتطبيقات للسوق العراقي.</Text>
          </View>
        </SectionCard>
        <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(DEVELOPER_WHATSAPP)} android_ripple={{ color: `${colors.gold}22` }} style={({ pressed }) => [styles.contact, { borderColor: colors.border, backgroundColor: colors.surface }, pressed && styles.pressed]}>
          <MaterialIcons name="chat-bubble-outline" size={20} color={colors.gold} />
          <Text style={[styles.contactText, { color: colors.ink }]}>تواصل مع المطوّر على واتساب</Text>
          <MaterialIcons name="chevron-left" size={22} color={colors.muted} />
        </Pressable>

        <Text style={[styles.group, { color: colors.muted }]}>الوثائق القانونية</Text>
        <SectionCard style={styles.list}>
          <LinkRow icon="privacy-tip" label="سياسة الخصوصية" onPress={() => router.push("/privacy" as never)} divider />
          <LinkRow icon="gavel" label="شروط الاستخدام" onPress={() => router.push("/terms" as never)} />
        </SectionCard>
        <Text style={[styles.footer, { color: colors.muted }]}>© 2026 مدرسة إيسن الابتدائية الأهلية · جميع الحقوق محفوظة</Text>
      </ScrollView>
    </ScreenContainer>
  );
}

function LinkRow({ icon, label, onPress, divider = false }: { icon: keyof typeof MaterialIcons.glyphMap; label: string; onPress: () => void; divider?: boolean }) {
  const colors = useSchoolColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} android_ripple={{ color: `${colors.gold}22` }} style={[styles.row, divider && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <View style={[styles.rowIcon, { backgroundColor: colors.paleBlue }]}><MaterialIcons name={icon} size={21} color={colors.gold} /></View>
      <Text style={[styles.rowText, { color: colors.ink }]}>{label}</Text>
      <MaterialIcons name="chevron-left" size={22} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingBottom: 46, paddingTop: 14 },
  hero: { alignItems: "center", gap: 10, paddingVertical: 24 },
  appName: { fontSize: 20, fontWeight: "900" },
  appText: { fontSize: 13, lineHeight: 22, textAlign: "center" },
  group: { fontSize: 12, fontWeight: "800", marginTop: 8, textAlign: "left" },
  developer: { alignItems: "center", flexDirection: "row", gap: 14 },
  devIcon: { alignItems: "center", borderRadius: 22, height: 56, justifyContent: "center", width: 56 },
  devCopy: { flex: 1, gap: 2 },
  devLabel: { fontSize: 11, fontWeight: "700", textAlign: "left" },
  devName: { fontSize: 18, fontWeight: "900", textAlign: "left" },
  devText: { fontSize: 12, lineHeight: 19, textAlign: "left" },
  contact: { alignItems: "center", borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, flexDirection: "row", gap: 10, minHeight: 56, paddingHorizontal: 16 },
  contactText: { flex: 1, fontSize: 14, fontWeight: "800", textAlign: "left" },
  pressed: { opacity: 0.85 },
  list: { padding: 0 },
  row: { alignItems: "center", flexDirection: "row", gap: 12, minHeight: 64, paddingHorizontal: 14 },
  rowIcon: { alignItems: "center", borderRadius: 20, height: 40, justifyContent: "center", width: 40 },
  rowText: { flex: 1, fontSize: 14, fontWeight: "800", textAlign: "left" },
  footer: { fontSize: 11, marginTop: 6, textAlign: "center" },
});
