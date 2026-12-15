import { ActivityIndicator, Alert, Animated, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@/components/app-icon";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { BackButton, SchoolHeader, schoolColors } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContent } from "@/lib/app-content-provider";
import { parseElectronicFormButtons } from "@/shared/app-content";
import { useSchoolStyles } from "@/lib/school-theme";

export default function ElectronicFormsScreen() {
  const router = useRouter();
  const { content } = useAppContent();
  const styles = useSchoolStyles(baseStyles);
  const buttons = parseElectronicFormButtons(content.electronicFormsButtons);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, { toValue: 1, duration: 380, useNativeDriver: true }).start();
  }, [entrance]);

  const openButton = async (id: string, url: string) => {
    if (!/^https:\/\//i.test(url)) {
      router.push(url as never);
      return;
    }
    setOpeningId(id);
    await new Promise((resolve) => setTimeout(resolve, 220));
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert("تعذر فتح الرابط", "تحقق من اتصال الإنترنت ثم حاول مرة أخرى.");
    } finally {
      setOpeningId(null);
    }
  };

  const entranceStyle = { opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] };

  return (
    <ScreenContainer className="px-4">
      <Animated.View style={[styles.animatedPage, entranceStyle]}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SchoolHeader title={content.electronicFormsLabel} subtitle="اختاروا الاستمارة أو الخدمة المطلوبة" action={<BackButton />} />
          <View style={styles.intro}><View style={styles.introIcon}><MaterialIcons name="description" size={26} color={schoolColors.gold} /></View><Text style={styles.introText}>يمكنكم الوصول إلى جميع الاستمارات الإلكترونية من مكان واحد.</Text></View>
          <View style={styles.buttons}>
            {buttons.map((button) => <Pressable key={button.id} accessibilityRole="button" disabled={openingId !== null} onPress={() => { void openButton(button.id, button.url); }} style={({ pressed }) => [styles.formButton, pressed && styles.pressed, openingId === button.id && styles.openingButton]}><Text style={styles.formButtonText}>{openingId === button.id ? "جاري فتح الرابط..." : button.label}</Text>{openingId === button.id ? <ActivityIndicator size="small" color={schoolColors.onGold} /> : <MaterialIcons name="arrow-back" size={21} color={schoolColors.onGold} />}</Pressable>)}
          </View>
          {!buttons.length ? <View style={styles.empty}><MaterialIcons name="info-outline" size={28} color={schoolColors.gold} /><Text style={styles.emptyText}>لا توجد استمارات متاحة حاليًا.</Text></View> : null}
        </ScrollView>
      </Animated.View>
      {openingId ? <View pointerEvents="none" style={styles.externalOverlay}><View style={styles.externalCard}><ActivityIndicator size="small" color={schoolColors.gold} /><Text style={styles.externalText}>جاري فتح الرابط الخارجي</Text></View></View> : null}
    </ScreenContainer>
  );
}

const baseStyles = StyleSheet.create({ animatedPage: { flex: 1 }, content: { flexGrow: 1, gap: 18, paddingBottom: 122, paddingTop: 14 }, intro: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 20, borderWidth: 1, flexDirection: "row-reverse", gap: 12, padding: 15 }, introIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 14, height: 46, justifyContent: "center", width: 46 }, introText: { color: schoolColors.muted, flex: 1, fontSize: 12, fontWeight: "700", lineHeight: 19, textAlign: "left" }, buttons: { alignItems: "stretch", flexGrow: 1, gap: 13, justifyContent: "center", marginTop: 20, width: "100%" }, formButton: { alignItems: "center", backgroundColor: schoolColors.gold, borderRadius: 16, flexDirection: "row-reverse", gap: 10, justifyContent: "space-between", minHeight: 58, paddingHorizontal: 19, shadowColor: "#000", shadowOffset: { height: 3, width: 0 }, shadowOpacity: 0.16, shadowRadius: 7, elevation: 4 }, openingButton: { opacity: 0.78, transform: [{ scale: 0.985 }] }, formButtonText: { color: schoolColors.onGold, flex: 1, fontSize: 14, fontWeight: "900", textAlign: "left" }, empty: { alignItems: "center", gap: 8, marginTop: 40 }, emptyText: { color: schoolColors.muted, fontSize: 13, fontWeight: "800" }, externalOverlay: { alignItems: "center", backgroundColor: "rgba(7,26,51,0.18)", bottom: 0, justifyContent: "center", left: 0, position: "absolute", right: 0, top: 0 }, externalCard: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.gold, borderRadius: 16, borderWidth: 1, flexDirection: "row-reverse", gap: 9, paddingHorizontal: 17, paddingVertical: 13, shadowColor: "#000", shadowOffset: { height: 4, width: 0 }, shadowOpacity: 0.2, shadowRadius: 9, elevation: 5 }, externalText: { color: schoolColors.white, fontSize: 12, fontWeight: "900" }, pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] } });
