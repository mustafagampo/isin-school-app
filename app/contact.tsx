import { useState } from "react";
import { Image, Linking, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@/components/app-icon";
import { BackButton, PrimaryButton, SchoolHeader, schoolColors } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { schoolServiceUrls } from "@/lib/school-services";
import { useSchoolStyles } from "@/lib/school-theme";

// موقع المدرسة (من رابط الخرائط الرسمي)
const SCHOOL_LAT = 31.9946408;
const SCHOOL_LNG = 44.876457;
const MAP_ZOOM = 16;
const TILE = 256;

// صورة الخريطة: بلاطات جاهزة (صور) تتركّب حول موقع المدرسة، فتظهر دائمًا بدون WebView.
function tileCoords() {
  const n = 2 ** MAP_ZOOM;
  const rad = (SCHOOL_LAT * Math.PI) / 180;
  return { x: ((SCHOOL_LNG + 180) / 360) * n, y: ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n };
}

function MapTiles({ pinStyle }: { pinStyle: object }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { x, y } = tileCoords();
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  const offsetX = size.w / 2 - (x - tx) * TILE;
  const offsetY = size.h / 2 - (y - ty) * TILE;
  const cols = Math.ceil(size.w / TILE / 2) + 1;
  const rows = Math.ceil(size.h / TILE / 2) + 1;
  const tiles: { key: string; left: number; top: number; uri: string }[] = [];
  if (size.w > 0) {
    for (let dx = -cols; dx <= cols; dx += 1) {
      for (let dy = -rows; dy <= rows; dy += 1) {
        tiles.push({ key: `${dx}:${dy}`, left: offsetX + dx * TILE, top: offsetY + dy * TILE, uri: `https://a.basemaps.cartocdn.com/rastertiles/voyager/${MAP_ZOOM}/${tx + dx}/${ty + dy}.png` });
      }
    }
  }
  return (
    <View style={StyleSheet.absoluteFill} onLayout={(event) => setSize({ w: event.nativeEvent.layout.width, h: event.nativeEvent.layout.height })}>
      {tiles.map((tile) => <Image key={tile.key} source={{ uri: tile.uri }} style={{ height: TILE, left: tile.left, position: "absolute", top: tile.top, width: TILE }} />)}
      <View pointerEvents="none" style={pinStyle}><MaterialIcons name="location-on" size={44} color="#E53935" /></View>
    </View>
  );
}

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
  const mapView = <MapTiles pinStyle={styles.mapPin} />;
  return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}><SchoolHeader title="تواصلوا معنا" subtitle="نحن قريبون دائمًا" action={<BackButton />} /><View style={styles.hero}><Text style={styles.heroTitle}>مدرسة إيسن الابتدائية الأهلية</Text><Text style={styles.heroBody}>الديوانية، العراق. افتحوا الموقع في الخرائط للوصول إلى المدرسة بسهولة.</Text><View style={styles.mapFrame}><View style={styles.mapFallback}><MaterialIcons name="location-on" size={34} color={schoolColors.gold} /></View>{mapView}</View><PrimaryButton label="فتح الموقع في الخرائط" icon="map" variant="gold" onPress={() => { void openSchoolInMaps(); }} /></View></ScrollView></ScreenContainer>;
}
const baseStyles = StyleSheet.create({ content: { gap: 14, paddingBottom: 46, paddingTop: 14 }, hero: { alignItems: "stretch", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderWidth: 1, borderRadius: 30, gap: 14, padding: 18 }, mapFrame: { backgroundColor: schoolColors.paleBlue, borderColor: schoolColors.border, borderRadius: 20, borderWidth: 1, height: 210, overflow: "hidden" }, mapFallback: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" }, mapPin: { alignItems: "center", bottom: "50%", left: 0, position: "absolute", right: 0 }, pin: { alignItems: "center", backgroundColor: "rgba(242,201,76,0.16)", borderRadius: 22, height: 52, justifyContent: "center", width: 52 }, heroTitle: { color: schoolColors.gold, fontSize: 19, fontWeight: "900", textAlign: "center" }, heroBody: { color: "#C7D6EA", fontSize: 13, lineHeight: 22, textAlign: "center" }, card: { gap: 16 }, row: { alignItems: "center", flexDirection: "row", gap: 12 }, rowIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 16, height: 46, justifyContent: "center", width: 46 }, rowCopy: { flex: 1 }, title: { color: schoolColors.gold, fontSize: 16, fontWeight: "900", textAlign: "left" }, text: { color: schoolColors.muted, fontSize: 12, lineHeight: 20, marginTop: 4, textAlign: "left" } });
