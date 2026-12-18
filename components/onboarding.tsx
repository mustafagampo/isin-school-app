import AsyncStorage from "@react-native-async-storage/async-storage";
import { FontAwesome5 } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { Extrapolation, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialIcons } from "@/components/app-icon";
import { OnboardingArt } from "@/components/onboarding-art";
import { ScreenBackdrop } from "@/components/screen-backdrop";
import { useSchoolColors } from "@/lib/school-theme";

const STORAGE_KEY = "isin-school-onboarding-done-v1";

type Chip = { icon: string; label: string; brand?: boolean };
type Page = { title: string; body: string; chips: Chip[] };

const PAGES: Page[] = [
  { title: "أهلاً بك في تطبيق مدرسة إيسن", body: "كل ما يخص المدرسة في مكان واحد: الأخبار، الصور، الخدمات، والتواصل مع الإدارة، بسهولة وسرعة.", chips: [{ icon: "article", label: "الأخبار" }, { icon: "photo-library", label: "المعرض" }, { icon: "apps", label: "الخدمات" }] },
  { title: "الأخبار والإعلانات", body: "تابع آخر أخبار المدرسة وإعلاناتها فور نشرها، وشاهد الفيديوهات وشارك رأيك بالتعليقات.", chips: [{ icon: "article", label: "أخبار" }, { icon: "ondemand-video", label: "فيديوهات" }, { icon: "forum", label: "تعليقات" }] },
  { title: "معرض الصور", body: "تصفح ألبومات الفعاليات والأنشطة المدرسية، واحفظ الصور التي تعجبك على هاتفك.", chips: [{ icon: "photo-album", label: "ألبومات" }, { icon: "download", label: "حفظ الصور" }, { icon: "share", label: "مشاركة" }] },
  { title: "خدمات المدرسة", body: "سجّل تلميذك، اشترك بالنقل المدرسي، وقدّم طلباتك والاستمارات إلكترونياً دون مراجعة.", chips: [{ icon: "how-to-reg", label: "التسجيل" }, { icon: "directions-bus", label: "النقل" }, { icon: "assignment", label: "الاستمارات" }] },
  { title: "ابقَ على اطلاع", body: "فعّل الإشعارات لتصلك الإعلانات المهمة، وتواصل مع المدرسة عبر واتساب أو الوصول إليها بالخرائط.", chips: [{ icon: "notifications-none", label: "الإشعارات" }, { icon: "whatsapp", label: "واتساب", brand: true }, { icon: "location-on", label: "الموقع" }] },
];
const LAST = PAGES.length - 1;
const SPRING = { damping: 22, stiffness: 150, mass: 0.9 };

/** صفحة واحدة: تتحرك حسب موقعها بالنسبة للصفحة الحالية (عمق + دوران + اختلاف سرعة الرسمة عن النص). */
function OnboardingPage({ i, pos, width, artSize, page }: { i: number; pos: SharedValue<number>; width: number; artSize: number; page: Page }) {
  const colors = useSchoolColors();
  const styles = useMemo(() => StyleSheet.create({
    page: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", paddingHorizontal: 26 },
    title: { color: colors.white, fontSize: 24, fontWeight: "900", lineHeight: 34, marginTop: 6, textAlign: "center" },
    text: { color: colors.muted, fontSize: 14, fontWeight: "600", lineHeight: 25, marginTop: 10, textAlign: "center" },
    chips: { flexDirection: "row", gap: 10, marginTop: 22 },
    chip: { alignItems: "center", backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 16, borderWidth: 1, gap: 6, minWidth: 90, paddingHorizontal: 12, paddingVertical: 11 },
    chipLabel: { color: colors.white, fontSize: 11, fontWeight: "800" },
  }), [colors]);

  const pageStyle = useAnimatedStyle(() => {
    const d = i - pos.value;
    const a = Math.abs(d);
    return {
      opacity: interpolate(a, [0, 0.7, 1], [1, 0.35, 0], Extrapolation.CLAMP),
      transform: [
        { perspective: 900 },
        { translateX: -d * width * 0.92 },
        { rotateY: `${interpolate(d, [-1, 0, 1], [-38, 0, 38], Extrapolation.CLAMP)}deg` },
        { scale: interpolate(a, [0, 1], [1, 0.78], Extrapolation.CLAMP) },
      ],
    };
  });
  // الرسمة تتحرك أسرع من النص، والنص يتأخر قليلاً: حركة عمق متدرجة.
  const artStyle = useAnimatedStyle(() => {
    const d = i - pos.value;
    return { transform: [{ translateX: -d * 70 }, { scale: interpolate(Math.abs(d), [0, 1], [1, 0.9], Extrapolation.CLAMP) }] };
  });
  const textStyle = useAnimatedStyle(() => {
    const d = i - pos.value;
    return { opacity: interpolate(Math.abs(d), [0, 0.5], [1, 0], Extrapolation.CLAMP), transform: [{ translateX: d * 46 }] };
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.page, pageStyle]}>
      <Animated.View style={artStyle}><OnboardingArt index={i} size={artSize} /></Animated.View>
      <Animated.View style={[{ alignItems: "center", alignSelf: "center", maxWidth: 520, width: "100%" }, textStyle]}>
        <Text style={styles.title}>{page.title}</Text>
        <Text style={styles.text}>{page.body}</Text>
        <View style={styles.chips}>
          {page.chips.map((chip) => (
            <View key={chip.label} style={styles.chip}>
              {chip.brand ? <FontAwesome5 name={chip.icon as never} size={17} color={colors.gold} /> : <MaterialIcons name={chip.icon as never} size={20} color={colors.gold} />}
              <Text style={styles.chipLabel}>{chip.label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

function Dot({ i, pos, color, activeColor }: { i: number; pos: SharedValue<number>; color: string; activeColor: string }) {
  const style = useAnimatedStyle(() => {
    const t = interpolate(pos.value, [i - 1, i, i + 1], [0, 1, 0], Extrapolation.CLAMP);
    return { width: 8 + 18 * t, backgroundColor: t > 0.5 ? activeColor : color };
  });
  return <Animated.View style={[{ borderRadius: 4, height: 8 }, style]} />;
}

export function Onboarding() {
  const colors = useSchoolColors();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);
  const pos = useSharedValue(0);
  const startPos = useSharedValue(0);
  const artSize = Math.min(width * 0.8, 310, Math.max(height - 470, 190));

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY).then((done) => { if (active && !done) setVisible(true); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const finish = useCallback(() => {
    setVisible(false);
    AsyncStorage.setItem(STORAGE_KEY, "1").catch(() => undefined);
  }, []);

  const goTo = useCallback((target: number) => {
    const next = Math.max(0, Math.min(LAST, target));
    setIndex(next);
    pos.value = withSpring(next, SPRING);
  }, [pos]);

  const onNext = useCallback(() => { if (index >= LAST) finish(); else goTo(index + 1); }, [finish, goTo, index]);

  // الإصبع نحو اليمين = الصفحة التالية (اتجاه القراءة العربي).
  const swipe = useMemo(() => Gesture.Pan().activeOffsetX([-14, 14])
    .onBegin(() => { startPos.value = Math.round(pos.value); })
    .onUpdate((e) => { pos.value = Math.max(-0.25, Math.min(LAST + 0.25, startPos.value + e.translationX / width)); })
    .onEnd((e) => {
      const projected = pos.value + e.velocityX / width * 0.25;
      const target = Math.max(0, Math.min(LAST, Math.round(projected)));
      runOnJS(goTo)(target);
    }), [goTo, pos, startPos, width]);

  const styles = useMemo(() => StyleSheet.create({
    root: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.canvas, zIndex: 500 },
    top: { alignItems: "center", flexDirection: "row", height: 44, justifyContent: "space-between", paddingHorizontal: 20 },
    counter: { color: colors.muted, fontSize: 12, fontWeight: "800" },
    skip: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
    skipText: { color: colors.muted, fontSize: 14, fontWeight: "800" },
    stageArea: { flex: 1 },
    bottom: { alignItems: "center", alignSelf: "center", gap: 20, maxWidth: 520, paddingHorizontal: 24, width: "100%" },
    dots: { alignItems: "center", flexDirection: "row", gap: 7 },
    button: { alignItems: "center", alignSelf: "stretch", backgroundColor: colors.goldFill, borderRadius: 18, justifyContent: "center", minHeight: 56 },
    buttonText: { color: colors.onGold, fontSize: 16, fontWeight: "900" },
    pressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },
  }), [colors]);

  if (!visible) return null;

  return (
    <View style={[styles.root, { paddingBottom: Math.max(insets.bottom, 16) + 8, paddingTop: Math.max(insets.top, 16) }]}>
      <ScreenBackdrop />
      <View style={styles.top}>
        <Text style={styles.counter}>{index + 1} / {PAGES.length}</Text>
        {index < LAST ? <Pressable accessibilityRole="button" accessibilityLabel="تخطي الشرح" onPress={finish} style={({ pressed }) => [styles.skip, pressed && styles.pressed]}><Text style={styles.skipText}>تخطي</Text></Pressable> : <View />}
      </View>
      <GestureDetector gesture={swipe}>
        <View style={styles.stageArea} collapsable={false}>
          {PAGES.map((page, i) => <OnboardingPage key={page.title} i={i} pos={pos} width={width} artSize={artSize} page={page} />)}
        </View>
      </GestureDetector>
      <View style={styles.bottom}>
        <View style={styles.dots}>{PAGES.map((_, i) => <Dot key={i} i={i} pos={pos} color={colors.border} activeColor={colors.gold} />)}</View>
        <Pressable accessibilityRole="button" onPress={onNext} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <Text style={styles.buttonText}>{index === LAST ? "ابدأ الآن" : "التالي"}</Text>
        </Pressable>
      </View>
    </View>
  );
}
