import { Linking, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { MaterialIcons } from "@/components/app-icon";
import { BackButton, PrimaryButton, SchoolHeader, schoolColors } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { schoolServiceUrls } from "@/lib/school-services";
import { useSchoolStyles } from "@/lib/school-theme";

// موقع المدرسة (من رابط الخرائط الرسمي)
const SCHOOL_LAT = 31.9946408;
const SCHOOL_LNG = 44.876457;
const MAP_EMBED_URL = `https://maps.google.com/maps?q=${SCHOOL_LAT},${SCHOOL_LNG}&z=16&output=embed`;

async function openSchoolInMaps() {
  // geo: يفتح قائمة تطبيقات الخرائط المثبتة (Google Maps، Waze، ...)
  const geoUrl = `geo:${SCHOOL_LAT},${SCHOOL_LNG}?q=${SCHOOL_LAT},${SCHOOL_LNG}(${encodeURIComponent("مدرسة إيسن الابتدائية")})`;
  try {
    await Linking.openURL(Platform.OS === "android" ? geoUrl : schoolServiceUrls.map);
  } catch {
    void Linking.openURL(schoolServiceUrls.map);
  }
}

export default function ContactScreen() {
  const styles = useSchoolStyles(baseStyles);
  const mapView = Platform.OS === "web"
    ? <iframe src={MAP_EMBED_URL} title="موقع المدرسة" style={{ border: 0, height: "100%", pointerEvents: "none", width: "100%" }} />
    : <WebView source={{ uri: MAP_EMBED_URL }} pointerEvents="none" scrollEnabled={false} javaScriptEnabled originWhitelist={["https://*"]} style={styles.mapWeb} />;
  return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}><SchoolHeader title="تواصلوا معنا" subtitle="نحن قريبون دائمًا" action={<BackButton />} /><View style={styles.hero}><Text style={styles.heroTitle}>مدرسة إيسن الابتدائية الأهلية</Text><Text style={styles.heroBody}>الديوانية، العراق. افتحوا الموقع في الخرائط للوصول إلى المدرسة بسهولة.</Text><View style={styles.mapFrame}><View style={styles.mapFallback}><MaterialIcons name="location-on" size={34} color={schoolColors.gold} /></View>{mapView}</View><PrimaryButton label="فتح الموقع في الخرائط" icon="map" variant="gold" onPress={() => { void openSchoolInMaps(); }} /></View></ScrollView></ScreenContainer>;
}
const baseStyles = StyleSheet.create({ content: { gap: 14, paddingBottom: 46, paddingTop: 14 }, hero: { alignItems: "stretch", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderWidth: 1, borderRadius: 30, gap: 14, padding: 18 }, mapFrame: { backgroundColor: schoolColors.paleBlue, borderColor: schoolColors.border, borderRadius: 20, borderWidth: 1, height: 210, overflow: "hidden" }, mapFallback: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" }, mapWeb: { backgroundColor: "transparent", flex: 1 }, pin: { alignItems: "center", backgroundColor: "rgba(242,201,76,0.16)", borderRadius: 22, height: 52, justifyContent: "center", width: 52 }, heroTitle: { color: schoolColors.gold, fontSize: 19, fontWeight: "900", textAlign: "center" }, heroBody: { color: "#C7D6EA", fontSize: 13, lineHeight: 22, textAlign: "center" }, card: { gap: 16 }, row: { alignItems: "center", flexDirection: "row", gap: 12 }, rowIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 16, height: 46, justifyContent: "center", width: 46 }, rowCopy: { flex: 1 }, title: { color: schoolColors.gold, fontSize: 16, fontWeight: "900", textAlign: "left" }, text: { color: schoolColors.muted, fontSize: 12, lineHeight: 20, marginTop: 4, textAlign: "left" } });
