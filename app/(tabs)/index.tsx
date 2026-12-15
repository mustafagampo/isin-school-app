import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BrandMark, EmptyState, schoolColors, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAppContent } from "@/lib/app-content-provider";
import { isServiceCardEnabled } from "@/shared/app-content";
import { HomeBannerCarousel } from "@/components/home-banner-carousel";
import { ContentNotificationDrawer } from "@/components/content-notification-drawer";
import { useContentNotifications } from "@/lib/content-notifications-provider";
import { useSchoolStyles } from "@/lib/school-theme";
import { YouTubeVideoSection } from "@/components/youtube-video-section";
import { FacebookPostSection } from "@/components/facebook-post-section";

const BUS_FEES_LABEL = "تسديد أجور النقل";
const BUS_FEES_URL = "https://isinschools.org/bus_transport_lookup.php";

export default function HomeScreen() {
  const router = useRouter();
  const { content } = useAppContent();
  const news = trpc.school.news.useQuery(undefined, { staleTime: 1000 * 60 * 5 });
  const { unreadCount } = useContentNotifications();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const styles = useSchoolStyles(baseStyles);

  return (
    <ScreenContainer className="px-4">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.homeHeader}><Pressable accessibilityRole="button" accessibilityLabel="الإشعارات" onPress={() => setNotificationsOpen(true)} style={({ pressed }) => [styles.bell, pressed && styles.pressed]}><MaterialIcons name="notifications-none" size={20} color={schoolColors.gold} />{unreadCount ? <View style={styles.badge}><Text style={styles.badgeText}>{unreadCount > 99 ? "99+" : unreadCount}</Text></View> : null}</Pressable><View style={styles.homeHeaderCopy}><Text style={styles.homeHeaderTitle}>{content.homeGreetingTitle}</Text><Text style={styles.homeHeaderSubtitle}>{content.homeSubtitle}</Text></View><View style={styles.homeBrand}><BrandMark /></View></View>
        <HomeBannerCarousel content={content} />
        <View style={styles.hero}>
          <View style={styles.heroSidebar}><Text style={styles.heroIndex}>01</Text></View>
          <View style={styles.heroTop}>
            <View style={styles.heroEmblem}><MaterialIcons name="menu-book" size={24} color={schoolColors.gold} /></View>
            <View><Text style={styles.heroKicker}>دليل الأسرة المدرسي</Text><Text style={styles.heroChipText}>مدرسة إيسن الابتدائية</Text></View>
          </View>
          <Text style={styles.heroTitle}>{content.homeHeroTitle}</Text>
          <Text style={styles.heroBody}>{content.homeHeroBody}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push("/register" as never)} style={({ pressed }) => [styles.heroAction, pressed && styles.pressed]}>
            <MaterialIcons name="arrow-back" size={20} color={schoolColors.onGold} /><Text style={styles.heroActionText}>{content.homeRegisterAction}</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push("/electronic-forms" as never)} style={({ pressed }) => [styles.formsButton, pressed && styles.pressed]}>
          <SectionCard style={styles.formsCard}><View style={styles.formsIcon}><MaterialIcons name="description" size={23} color={schoolColors.gold} /></View><Text style={styles.formsText}>{content.electronicFormsLabel}</Text><MaterialIcons name="chevron-left" size={22} color={schoolColors.gold} /></SectionCard>
        </Pressable>
        <View style={styles.quickHeader}><Text style={styles.quickTitle}>{content.homeServicesTitle}</Text><Text style={styles.quickCaption}>{content.homeServicesCaption}</Text></View>
        <View style={styles.quickGrid}>
          <QuickAction styles={styles} icon="payments" label={content.homeNewsCardLabel === "آخر الأخبار" ? BUS_FEES_LABEL : content.homeNewsCardLabel} onPress={() => openService(router, content.homeNewsCardEnabled, { pathname: "/web", params: { title: BUS_FEES_LABEL, url: BUS_FEES_URL } }, content.serviceClosedMessage)} />
          <QuickAction styles={styles} icon="swap-horiz" label={content.transferCardLabel} onPress={() => openService(router, content.transferCardEnabled, "/student-transfer", content.serviceClosedMessage)} />
          <QuickAction styles={styles} icon="edit-note" label={content.homeRegistrationCardLabel} onPress={() => openService(router, content.homeRegistrationCardEnabled, "/register", content.serviceClosedMessage)} />
          <QuickAction styles={styles} icon="directions-bus" label={content.homeDriverCardLabel} onPress={() => openService(router, content.homeDriverCardEnabled, "/driver-registration", content.serviceClosedMessage)} />
          <QuickAction styles={styles} icon="route" label={content.homeTransportCardLabel} onPress={() => openService(router, content.homeTransportCardEnabled, "/bus-subscription", content.serviceClosedMessage)} />
          <QuickAction styles={styles} icon="work-outline" label={content.homeJobsCardLabel} onPress={() => openService(router, content.homeJobsCardEnabled, "/jobs", content.serviceClosedMessage)} />
        </View>
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{content.homeAnnouncementsTitle}</Text><Pressable accessibilityRole="button" onPress={() => router.push("/(tabs)/news" as never)}><Text style={styles.link}>{content.homeAnnouncementsAction}</Text></Pressable></View>
        {news.isLoading ? <EmptyState loading title="جاري تجهيز الأخبار" text="يتم جلب آخر الأخبار الرسمية من المدرسة." /> : news.data?.length ? <View style={styles.newsList}>{news.data.slice(0, 3).map((item: { id: string; title: string; date: string; imageUrl: string | null }) => <Pressable key={item.id} accessibilityRole="button" onPress={() => router.push(`/news/${item.id}` as never)} style={({ pressed }) => [pressed && styles.pressed]}><SectionCard style={styles.newsCard}><View style={styles.newsRow}><View style={styles.newsCopy}><Text numberOfLines={2} style={styles.newsTitle}>{item.title}</Text><Text style={styles.date}>{item.date || "إعلان رسمي"}</Text></View>{item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.newsImage} /> : <View style={styles.newsFallback}><MaterialIcons name="campaign" size={26} color={schoolColors.gold} /></View>}</View></SectionCard></Pressable>)}</View> : <EmptyState title="لا تتوفر أخبار للعرض" text="تحقق من اتصال الإنترنت ثم حاول مجددًا." />}
        <YouTubeVideoSection interactionsEnabled={content.socialInteractionsEnabled !== "false"} />
        <FacebookPostSection interactionsEnabled={content.socialInteractionsEnabled !== "false"} />
      </ScrollView>
      <ContentNotificationDrawer visible={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
    </ScreenContainer>
  );
}

function openService(router: ReturnType<typeof useRouter>, enabled: string, route: string | { pathname: string; params: Record<string, string> }, message: string) {
  if (!isServiceCardEnabled(enabled)) {
    Alert.alert("الخدمة متوقفة", message || "الخدمة متوقفة حاليًا، يرجى التواصل مع إدارة المدرسة.");
    return;
  }
  router.push(route as never);
}

function QuickAction({ styles, icon, label, onPress }: { styles: typeof baseStyles; icon: keyof typeof MaterialIcons.glyphMap; label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.quickPressable, pressed && styles.pressed]}><SectionCard style={styles.quick}><View style={styles.quickTop}><View style={styles.quickIcon}><MaterialIcons name={icon} size={22} color={schoolColors.gold} /></View><MaterialIcons name="chevron-left" size={18} color={schoolColors.muted} /></View><Text numberOfLines={2} style={styles.quickText}>{label}</Text></SectionCard></Pressable>;
}

const baseStyles = StyleSheet.create({ content: { paddingBottom: 122, paddingTop: 14 }, homeHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 20, minHeight: 58 }, homeHeaderCopy: { flex: 1, paddingHorizontal: 8 }, homeHeaderTitle: { color: schoolColors.gold, fontSize: 24, fontWeight: "900", textAlign: "center" }, homeHeaderSubtitle: { color: schoolColors.muted, fontSize: 12, fontWeight: "700", marginTop: 4, textAlign: "center" }, homeBrand: { alignItems: "flex-end", width: 58 }, bell: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 13, borderWidth: 1, height: 38, justifyContent: "center", position: "relative", width: 38 }, badge: { alignItems: "center", backgroundColor: schoolColors.red, borderColor: schoolColors.canvas, borderRadius: 9, borderWidth: 2, height: 18, justifyContent: "center", position: "absolute", right: -6, top: -6, minWidth: 20, paddingHorizontal: 4 }, badgeText: { color: schoolColors.canvas, fontSize: 9, fontWeight: "900" }, hero: { backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderLeftColor: schoolColors.gold, borderLeftWidth: 5, borderRadius: 26, borderWidth: 1, minHeight: 252, overflow: "hidden", padding: 21, paddingLeft: 31, position: "relative" }, heroSidebar: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderBottomRightRadius: 18, height: 74, justifyContent: "center", left: 0, position: "absolute", top: 0, width: 55 }, heroIndex: { color: schoolColors.gold, fontSize: 18, fontWeight: "900" }, heroTop: { alignItems: "center", flexDirection: "row", gap: 10 }, heroKicker: { color: schoolColors.gold, fontSize: 10, fontWeight: "900", letterSpacing: 0.45, textAlign: "left" }, heroChipText: { color: schoolColors.white, fontSize: 12, fontWeight: "800", marginTop: 3, textAlign: "left" }, heroEmblem: { alignItems: "center", backgroundColor: schoolColors.paleGold, borderRadius: 14, height: 44, justifyContent: "center", width: 44 }, heroTitle: { color: schoolColors.white, fontSize: 27, fontWeight: "900", letterSpacing: -0.7, lineHeight: 38, marginTop: 26, textAlign: "left" }, heroBody: { color: schoolColors.muted, fontSize: 13, lineHeight: 21, marginTop: 9, maxWidth: "94%", textAlign: "left" }, heroAction: { alignItems: "center", alignSelf: "flex-start", backgroundColor: schoolColors.gold, borderRadius: 14, flexDirection: "row", gap: 7, marginTop: 18, paddingHorizontal: 15, paddingVertical: 11 }, heroActionText: { color: schoolColors.onGold, fontSize: 13, fontWeight: "900" }, formsButton: { marginTop: 16 }, formsCard: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.gold, flexDirection: "row-reverse", gap: 11, minHeight: 66, paddingHorizontal: 16 }, formsIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 13, height: 40, justifyContent: "center", width: 40 }, formsText: { color: schoolColors.white, flex: 1, fontSize: 15, fontWeight: "900", textAlign: "right" }, quickHeader: { alignItems: "flex-end", flexDirection: "row-reverse", justifyContent: "space-between", marginBottom: 10, marginTop: 24 }, quickTitle: { color: schoolColors.gold, fontSize: 20, fontWeight: "900" }, quickCaption: { color: schoolColors.muted, fontSize: 11, fontWeight: "700" }, quickGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 10 }, quickPressable: { flexBasis: "48%", flexGrow: 1 }, quick: { backgroundColor: schoolColors.surface, gap: 10, minHeight: 106, padding: 13 }, quickTop: { alignItems: "center", flexDirection: "row-reverse", justifyContent: "space-between" }, quickIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 13, height: 38, justifyContent: "center", width: 38 }, quickText: { color: schoolColors.white, fontSize: 13, fontWeight: "900", lineHeight: 20, minHeight: 40, textAlign: "right" }, sectionHeader: { alignItems: "center", flexDirection: "row-reverse", justifyContent: "space-between", marginBottom: 12, marginTop: 27 }, sectionTitle: { color: schoolColors.gold, fontSize: 20, fontWeight: "900" }, link: { color: schoolColors.gold, fontSize: 12, fontWeight: "900" }, newsList: { gap: 11 }, newsCard: { backgroundColor: schoolColors.surface, padding: 13 }, newsRow: { flexDirection: "row-reverse", gap: 13 }, newsCopy: { flex: 1, justifyContent: "center" }, newsTitle: { color: schoolColors.white, fontSize: 15, fontWeight: "900", lineHeight: 22, textAlign: "right" }, date: { color: schoolColors.muted, fontSize: 11, marginTop: 6, textAlign: "right" }, newsImage: { borderRadius: 16, height: 82, width: 82 }, newsFallback: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 16, height: 82, justifyContent: "center", width: 82 }, pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] } });
