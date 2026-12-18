import { parseFooterCredit } from "@/shared/footer-credit";
import { Alert, Image, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { MaterialIcons } from "@/components/app-icon";
import { useRouter } from "expo-router";
import { useState } from "react";
import * as Auth from "@/lib/_core/auth";
import { startOAuthLogin } from "@/constants/oauth";
import { BrandMark, SchoolHeader, schoolColors, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { openSchoolSocial, schoolServiceUrls, type SocialPlatform } from "@/lib/school-services";
import { useAppContent } from "@/lib/app-content-provider";
import { useAuth } from "@/hooks/use-auth";
import { useSchoolColors, useSchoolStyles } from "@/lib/school-theme";

const ADMIN_EMAIL = "mememood@gmail.com";

export default function MoreScreen() {
  const router = useRouter();
  const { content } = useAppContent();
  const credit = parseFooterCredit(content.moreFooterCredit);
  const styles = useSchoolStyles(baseStyles);
  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const { user, logout } = useAuth();
  const isAdmin = user?.email?.trim().toLowerCase() === ADMIN_EMAIL;
  const [signingIn, setSigningIn] = useState(false);
  // تسجيل الدخول: المسؤول يفتح له لوحة التحكم، والزائر العادي يرجع للرئيسية ويقدر يعلّق.
  const signIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      await startOAuthLogin();
      const info = await Auth.getUserInfo();
      if (!info) return;
      if (info.email?.trim().toLowerCase() === ADMIN_EMAIL) router.push("/app-control" as never);
      else router.replace("/(tabs)" as never);
    } finally {
      setSigningIn(false);
    }
  };
  const confirmLogout = () => Alert.alert("تسجيل الخروج", `سيتم تسجيل الخروج من الحساب${user?.email ? ` ${user.email}` : ""}. تقدر تدخل بحساب آخر بعدها.`, [{ text: "إلغاء", style: "cancel" }, { text: "تسجيل الخروج", style: "destructive", onPress: () => { void logout(); } }]);

  return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
    <SchoolHeader title={content.moreHeaderTitle} subtitle={content.moreHeaderSubtitle} />
    <View style={styles.profile}><BrandMark size={56} /><View style={styles.profileCopy}><Text style={styles.profileTitle}>مجتمع إيسن التعليمي</Text><Text style={styles.profileBody}>كل تفاصيل الخدمات والدعم والإعدادات في مساحة واحدة.</Text></View></View>
    <Text style={styles.groupTitle}>الخدمات</Text>
    <SectionCard style={styles.menu}>
      <MenuRow styles={styles} icon="location-on" label="الموقع والتواصل" onPress={() => router.push("/contact" as never)} />
      <MenuRow styles={styles} icon="storefront" label="المتجر" onPress={() => { void Linking.openURL(schoolServiceUrls.store); }} />
      <WhatsAppMenuRow styles={styles} onPress={() => setWhatsappOpen(true)} />
      <MenuRow styles={styles} icon="support-agent" label="الدعم الفني" onPress={() => router.push("/support" as never)} last />
    </SectionCard>
    <Text style={styles.groupTitle}>إعدادات التطبيق</Text>
    <SectionCard style={styles.menu}><MenuRow styles={styles} icon="tune" label="الإعدادات" onPress={() => router.push("/settings" as never)} last={false} />{isAdmin ? <MenuRow styles={styles} icon="admin-panel-settings" label="لوحة التحكم" onPress={() => router.push("/app-control" as never)} /> : null}{user ? <MenuRow styles={styles} icon="logout" label="تسجيل الخروج" hint={user.email ?? user.name ?? undefined} danger onPress={confirmLogout} last /> : <MenuRow styles={styles} icon="login" brandIcon="google" label="تسجيل الدخول" onPress={() => { void signIn(); }} last />}</SectionCard>
    <Text style={[styles.groupTitle, styles.socialTitle]}>تابعوا المدرسة</Text>
    <View style={styles.socialRow}><SocialIcon styles={styles} icon="facebook-f" label="Facebook" platform="facebook" /><SocialIcon styles={styles} icon="instagram" label="Instagram" platform="instagram" /><SocialIcon styles={styles} icon="youtube" label="YouTube" platform="youtube" /><WebsiteIcon styles={styles} /></View>
    {credit.visible ? <Pressable accessibilityRole={credit.url ? "link" : undefined} disabled={!credit.url} onPress={() => credit.url && void Linking.openURL(credit.url)} style={({ pressed }) => [styles.credit, pressed && Boolean(credit.url) && styles.pressed]}><Text style={styles.creditText}>{credit.text}</Text></Pressable> : null}
  </ScrollView><WhatsAppModal visible={whatsappOpen} styles={styles} onClose={() => setWhatsappOpen(false)} /></ScreenContainer>;
}

function MenuRow({ styles, icon, label, onPress, last = false, hint, danger = false, brandIcon }: { styles: typeof baseStyles; icon: keyof typeof MaterialIcons.glyphMap; brandIcon?: "google"; label: string; onPress: () => void; last?: boolean; hint?: string; danger?: boolean }) { const themeColors = useSchoolColors(); return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.menuRow, !last && styles.menuBorder, pressed && styles.pressed]}><View style={styles.menuLeading}><View style={styles.menuIcon}>{brandIcon ? <FontAwesome5 name={brandIcon} size={19} color={schoolColors.gold} /> : <MaterialIcons name={icon} size={21} color={danger ? themeColors.red : schoolColors.gold} />}</View><View style={{ flexShrink: 1 }}><Text style={[styles.menuLabel, danger && { color: themeColors.red }]}>{label}</Text>{hint ? <Text numberOfLines={1} style={{ color: schoolColors.muted, fontSize: 10, marginTop: 2, textAlign: "left" }}>{hint}</Text> : null}</View></View><MaterialIcons name="chevron-left" size={22} color={schoolColors.muted} /></Pressable>; }
function WhatsAppMenuRow({ styles, onPress }: { styles: typeof baseStyles; onPress: () => void }) { return <Pressable accessibilityRole="button" accessibilityLabel="فتح جهات واتساب" onPress={onPress} style={({ pressed }) => [styles.menuRow, styles.menuBorder, pressed && styles.pressed]}><View style={styles.menuLeading}><View style={styles.menuIcon}><FontAwesome5 name="whatsapp" size={21} color={schoolColors.gold} /></View><Text style={styles.menuLabel}>واتساب</Text></View><MaterialIcons name="chevron-left" size={22} color={schoolColors.muted} /></Pressable>; }
function WhatsAppModal({ visible, styles, onClose }: { visible: boolean; styles: typeof baseStyles; onClose: () => void }) { const contacts = [{ label: "الاستعلامات", phone: "07808252671" }, { label: "الحسابات المالية", phone: "07877422235" }, { label: "برنامج المتابعة الإلكتروني", phone: "07817207894" }, { label: "الإدارة", phone: "07808252674" }]; const openContact = (phone: string) => { onClose(); void Linking.openURL(`https://wa.me/964${phone.slice(1)}`); }; return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}><Pressable style={styles.modalBackdrop} onPress={onClose}><Pressable style={styles.modalCard} onPress={(event) => event.stopPropagation()}><View style={styles.modalHeader}><Text style={styles.modalTitle}>تواصل عبر واتساب</Text><Pressable accessibilityRole="button" accessibilityLabel="إغلاق" onPress={onClose} style={styles.closeButton}><MaterialIcons name="close" size={21} color={schoolColors.white} /></Pressable></View><Text style={styles.modalHint}>اختر الجهة التي تريد التواصل معها:</Text>{contacts.map((contact) => <Pressable key={contact.phone} accessibilityRole="button" onPress={() => openContact(contact.phone)} style={({ pressed }) => [styles.contactRow, pressed && styles.pressed]}><View style={styles.contactIcon}><FontAwesome5 name="whatsapp" size={19} color={schoolColors.gold} /></View><View style={styles.contactCopy}><Text style={styles.contactLabel}>{contact.label}</Text><Text style={styles.contactPhone}>{contact.phone}</Text></View><MaterialIcons name="open-in-new" size={19} color={schoolColors.muted} /></Pressable>)}</Pressable></Pressable></Modal>; }
const SOCIAL_BRAND: Record<SocialPlatform, string> = { facebook: "#1877F2", instagram: "#E1306C", youtube: "#FF0000" };
function SocialIcon({ styles, icon, label, platform }: { styles: typeof baseStyles; icon: "facebook-f" | "instagram" | "youtube"; label: string; platform: SocialPlatform }) { return <Pressable accessibilityRole="button" accessibilityLabel={`فتح ${label}`} onPress={() => openSchoolSocial(platform)} style={({ pressed }) => [styles.socialIcon, { backgroundColor: SOCIAL_BRAND[platform] }, pressed && styles.pressed]}><FontAwesome5 name={icon} size={icon === "youtube" ? 16 : 18} color="#FFFFFF" /></Pressable>; }
function WebsiteIcon({ styles }: { styles: typeof baseStyles }) { return <Pressable accessibilityRole="link" accessibilityLabel="فتح موقع المدرسة" onPress={() => { void Linking.openURL(schoolServiceUrls.website); }} style={({ pressed }) => [styles.socialIcon, styles.websiteTile, pressed && styles.pressed]}><Image source={require("../../assets/images/official-school-icon.png")} resizeMode="contain" style={styles.websiteImage} /></Pressable>; }

const baseStyles = StyleSheet.create({ content: { gap: 13, paddingBottom: 122, paddingTop: 14 }, profile: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 23, borderWidth: 1, flexDirection: "row-reverse", gap: 13, padding: 16 }, profileCopy: { flex: 1 }, profileTitle: { color: schoolColors.white, fontSize: 16, fontWeight: "900", textAlign: "left" }, profileBody: { color: schoolColors.muted, fontSize: 11, lineHeight: 18, marginTop: 4, textAlign: "left" }, groupTitle: { color: schoolColors.muted, fontSize: 12, fontWeight: "800", letterSpacing: 0.3, marginTop: 14, paddingHorizontal: 4, textAlign: "left" }, socialTitle: { alignSelf: "stretch", marginTop: 22, textAlign: "center" }, menu: { padding: 0 }, menuRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", minHeight: 66, paddingHorizontal: 14 }, menuLeading: { alignItems: "center", flexDirection: "row", gap: 11 }, menuBorder: { borderBottomColor: schoolColors.border, borderBottomWidth: 1 }, menuIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 19, height: 40, justifyContent: "center", width: 40 }, menuLabel: { color: schoolColors.white, fontSize: 14, fontWeight: "900", textAlign: "left" }, socialRow: { alignSelf: "center", flexDirection: "row", gap: 14, marginBottom: 14 }, socialIcon: { alignItems: "center", borderRadius: 20, height: 40, justifyContent: "center", width: 40 }, websiteTile: { backgroundColor: "#FFFFFF", overflow: "hidden" }, websiteImage: { height: 30, width: 30 }, versionText: { color: schoolColors.muted, fontSize: 11, fontWeight: "700", marginTop: -2, textAlign: "center" }, credit: { alignSelf: "center", borderBottomColor: schoolColors.gold, borderBottomWidth: 1, marginTop: -7, paddingBottom: 2 }, creditText: { color: schoolColors.gold, fontSize: 11, fontWeight: "800" }, modalBackdrop: { alignItems: "center", backgroundColor: "rgba(0,0,0,0.62)", flex: 1, justifyContent: "center", padding: 20 }, modalCard: { backgroundColor: schoolColors.surface, borderColor: schoolColors.gold, borderRadius: 22, borderWidth: 1, gap: 9, maxWidth: 460, padding: 16, width: "100%" }, modalHeader: { alignItems: "center", flexDirection: "row-reverse", justifyContent: "space-between" }, modalTitle: { color: schoolColors.gold, flex: 1, fontSize: 18, fontWeight: "900", textAlign: "left" }, closeButton: { alignItems: "center", height: 34, justifyContent: "center", width: 34 }, modalHint: { color: schoolColors.muted, fontSize: 12, marginBottom: 4, textAlign: "left" }, contactRow: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderColor: schoolColors.border, borderRadius: 14, borderWidth: 1, flexDirection: "row-reverse", gap: 10, minHeight: 58, paddingHorizontal: 10 }, contactIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 11, height: 34, justifyContent: "center", width: 34 }, contactCopy: { flex: 1, gap: 2 }, contactLabel: { color: schoolColors.white, fontSize: 13, fontWeight: "900", textAlign: "left" }, contactPhone: { color: schoolColors.muted, fontSize: 11, textAlign: "left" }, pressed: { opacity: 0.76, transform: [{ scale: 0.985 }] } });
