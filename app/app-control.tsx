import { isSafeCreditUrl, parseFooterCredit, serializeFooterCredit } from "@/shared/footer-credit";
import { appStorageUrl } from "@/lib/storage-url-client";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
import { Alert, Animated as RNAnimated, PanResponder, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { MaterialIcons } from "@/components/app-icon";
import { BackButton, SchoolHeader, schoolColors, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContent } from "@/lib/app-content-provider";
import { useContentNotifications } from "@/lib/content-notifications-provider";
import { trpc } from "@/lib/trpc";
import { isServiceCardEnabled, parseElectronicFormButtons, type EditableAppContent, type ElectronicFormButton } from "@/shared/app-content";
import { useSchoolColors, useSchoolStyles } from "@/lib/school-theme";
import { useAuth } from "@/hooks/use-auth";
import { startOAuthLogin } from "@/constants/oauth";
import Animated, { FadeInDown } from "react-native-reanimated";
import type { ReactNode } from "react";

type FieldKey = keyof EditableAppContent;

const labels: Record<FieldKey, string> = { homeGreetingTitle: "تحية الرئيسية", homeSubtitle: "وصف المنصة", homeHeroTitle: "عنوان البطاقة التعريفية", homeHeroBody: "وصف البطاقة التعريفية", homeRegisterAction: "زر التسجيل", homeServicesTitle: "عنوان الخدمات", homeServicesCaption: "وصف الخدمات", homeNewsCardLabel: "بطاقة آخر الأخبار", homeNewsCardEnabled: "تشغيل بطاقة آخر الأخبار", transferCardLabel: "بطاقة طلب النقل", transferCardEnabled: "تشغيل بطاقة طلب النقل", homeRegistrationCardLabel: "بطاقة التسجيل الإلكتروني", homeRegistrationCardEnabled: "تشغيل بطاقة التسجيل الإلكتروني", homeDriverCardLabel: "بطاقة تسجيل السائق", homeDriverCardEnabled: "تشغيل بطاقة تسجيل السائق", homeTransportCardLabel: "بطاقة خطوط النقل", homeTransportCardEnabled: "تشغيل بطاقة خطوط النقل", homeJobsCardLabel: "بطاقة التوظيف", homeJobsCardEnabled: "تشغيل بطاقة التوظيف", electronicFormsLabel: "عنوان بطاقة الاستمارات الإلكترونية", electronicFormsButtons: "أزرار الاستمارات (JSON: الاسم والرابط)", serviceClosedMessage: "رسالة إيقاف بطاقات الخدمات", homeAnnouncementsTitle: "عنوان الإعلانات", homeAnnouncementsAction: "زر عرض الإعلانات", socialInteractionsEnabled: "تفعيل التعليقات والإعجابات داخل التطبيق", tabHomeLabel: "تبويب الرئيسية", tabNewsLabel: "تبويب الأخبار", tabGalleryLabel: "تبويب المعرض", tabMoreLabel: "تبويب المزيد", newsHeaderTitle: "عنوان صفحة الأخبار", newsHeaderSubtitle: "وصف صفحة الأخبار", newsIntroText: "تعريف صفحة الأخبار", newsReadAction: "زر قراءة الخبر", galleryHeaderTitle: "عنوان صفحة المعرض", galleryHeaderSubtitle: "وصف صفحة المعرض", galleryIntroTitle: "عنوان تعريف المعرض", galleryIntroBody: "وصف تعريف المعرض", moreHeaderTitle: "عنوان صفحة المزيد", moreHeaderSubtitle: "وصف صفحة المزيد", moreSettingsLabel: "اسم مدخل لوحة الإعدادات", moreFooterCredit: "توقيع أسفل الإصدار", settingsHeaderTitle: "عنوان إعدادات التفاعل", settingsHeaderSubtitle: "وصف إعدادات التفاعل", controlHeaderTitle: "عنوان لوحة الإعدادات", controlHeaderSubtitle: "وصف لوحة الإعدادات", registrationHeaderTitle: "عنوان التسجيل الإلكتروني", registrationHeaderSubtitle: "وصف التسجيل الإلكتروني", driverHeaderTitle: "عنوان تسجيل السائق", driverHeaderSubtitle: "وصف تسجيل السائق", transportHeaderTitle: "عنوان خطوط النقل", transportHeaderSubtitle: "وصف خطوط النقل", jobsHeaderTitle: "عنوان التوظيف", jobsHeaderSubtitle: "وصف التوظيف", jobsStatus: "حالة صفحة التوظيف", jobsClosedMessage: "رسالة إيقاف صفحة التوظيف", jobsSubmitLabel: "زر إرسال طلب التوظيف", updateEnabled: "تفعيل نظام التحديث", latestAppVersion: "أحدث إصدار منشور", minimumAppVersion: "أدنى إصدار مسموح", updateTitle: "عنوان نافذة التحديث", updateMessage: "رسالة نافذة التحديث", updateReleaseNotes: "ملاحظات الإصدار الجديد", googlePlayUpdateUrl: "رابط التحديث من متجر Google Play", directDownloadUpdateUrl: "رابط ملف APK المباشر", contactHeaderTitle: "عنوان التواصل", contactHeaderSubtitle: "وصف التواصل", supportHeaderTitle: "عنوان الدعم", supportHeaderSubtitle: "وصف الدعم", adminHeaderTitle: "عنوان بوابة الإدارة", adminHeaderSubtitle: "وصف بوابة الإدارة", notificationsHeaderTitle: "عنوان الإشعارات", notificationsHeaderSubtitle: "وصف الإشعارات", banner1ImageUrl: "صورة البنر الأول", banner1Title: "عنوان البنر الأول", banner1Subtitle: "وصف البنر الأول", banner1Route: "مسار البنر الأول", banner2ImageUrl: "صورة البنر الثاني", banner2Title: "عنوان البنر الثاني", banner2Subtitle: "وصف البنر الثاني", banner2Route: "مسار البنر الثاني", banner3ImageUrl: "صورة البنر الثالث", banner3Title: "عنوان البنر الثالث", banner3Subtitle: "وصف البنر الثالث", banner3Route: "مسار البنر الثالث", transferHeaderTitle: "عنوان صفحة النقل", transferHeaderSubtitle: "وصف صفحة النقل", transferHeroTitle: "عنوان بطاقة النقل", transferHeroBody: "وصف بطاقة النقل", transferOfficialMessage: "الرسالة الرسمية قبل الحقول", transferNotice: "تنبيه دقة البيانات", transferSubmitLabel: "زر إرسال النقل" };

const FIELD_GROUPS: { title: string; subtitle: string; icon: keyof typeof MaterialIcons.glyphMap; keys: FieldKey[] }[] = [
  { title: "الرئيسية والخدمات", subtitle: "النصوص والبطاقات التي تظهر في الواجهة الرئيسية.", icon: "home", keys: ["homeGreetingTitle", "homeSubtitle", "homeHeroTitle", "homeHeroBody", "homeRegisterAction", "homeServicesTitle", "homeServicesCaption", "homeNewsCardLabel", "homeNewsCardEnabled", "transferCardLabel", "transferCardEnabled", "homeRegistrationCardLabel", "homeRegistrationCardEnabled", "homeDriverCardLabel", "homeDriverCardEnabled", "homeTransportCardLabel", "homeTransportCardEnabled", "homeJobsCardLabel", "homeJobsCardEnabled", "electronicFormsLabel", "electronicFormsButtons", "serviceClosedMessage", "homeAnnouncementsTitle", "homeAnnouncementsAction", "socialInteractionsEnabled"] },
  { title: "التنقل والعناوين العامة", subtitle: "تسميات التبويبات وعناوين الصفحات الأساسية.", icon: "web-asset", keys: ["tabHomeLabel", "tabNewsLabel", "tabGalleryLabel", "tabMoreLabel", "newsHeaderTitle", "newsHeaderSubtitle", "newsIntroText", "newsReadAction", "galleryHeaderTitle", "galleryHeaderSubtitle", "galleryIntroTitle", "galleryIntroBody", "moreHeaderTitle", "moreHeaderSubtitle", "moreSettingsLabel"] },
  { title: "النماذج والخدمات المستقلة", subtitle: "عناوين النماذج ورسائلها وأزرار الإرسال.", icon: "assignment", keys: ["registrationHeaderTitle", "registrationHeaderSubtitle", "driverHeaderTitle", "driverHeaderSubtitle", "transportHeaderTitle", "transportHeaderSubtitle", "jobsHeaderTitle", "jobsHeaderSubtitle", "jobsStatus", "jobsClosedMessage", "jobsSubmitLabel", "transferHeaderTitle", "transferHeaderSubtitle", "transferHeroTitle", "transferHeroBody", "transferOfficialMessage", "transferNotice", "transferSubmitLabel"] },
  { title: "التحديث والتواصل", subtitle: "إدارة التحديث الداخلي، الإصدار، ملف APK، ورسالة التحديث.", icon: "system-update", keys: ["updateEnabled", "latestAppVersion", "minimumAppVersion", "updateTitle", "updateMessage", "updateReleaseNotes", "googlePlayUpdateUrl", "directDownloadUpdateUrl", "contactHeaderTitle", "contactHeaderSubtitle", "supportHeaderTitle", "supportHeaderSubtitle", "adminHeaderTitle", "adminHeaderSubtitle", "notificationsHeaderTitle", "notificationsHeaderSubtitle", "settingsHeaderTitle", "settingsHeaderSubtitle", "controlHeaderTitle", "controlHeaderSubtitle"] },
  { title: "البنرات الرئيسية", subtitle: "المقاس الموصى به لكل بنر: 1600 × 700 بكسل بنسبة 16:7. ارفع صورة أفقية بهذا القياس لتظهر كاملة دون قص أو تشوه.", icon: "view-carousel", keys: ["banner1ImageUrl", "banner1Title", "banner1Subtitle", "banner1Route", "banner2ImageUrl", "banner2Title", "banner2Subtitle", "banner2Route", "banner3ImageUrl", "banner3Title", "banner3Subtitle", "banner3Route"] },
];

export default function AppControlScreen() { const palette = useSchoolColors();
  const router = useRouter();
  const { content, refresh } = useAppContent();
  const { clearHistory } = useContentNotifications();
  const { user, loading: authLoading, logout } = useAuth();
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EditableAppContent>(content);
  const baseline = useRef<EditableAppContent>(content);
  const [message, setMessage] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const styles = useSchoolStyles(baseStyles);
  const update = trpc.appContent.update.useMutation();
  const upload = trpc.appContent.uploadBanner.useMutation();
  const send = trpc.appContent.sendNotification.useMutation();
  const verified = user?.email?.trim().toLowerCase() === "mememood@gmail.com";

  useEffect(() => { if (!verified) { setDraft(content); baseline.current = content; } }, [content, verified]);

  const pickImage = async (setUrl: (value: string) => void, aspect?: [number, number]) => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect, quality: 0.8, base64: true });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset?.base64) return;
    try {
      const res = await upload.mutateAsync({ base64: asset.base64, mimeType: (asset.mimeType ?? "image/jpeg") as "image/jpeg" | "image/png" | "image/webp" });
      setUrl(appStorageUrl(res.url));
    } catch (error) {
      Alert.alert("تعذر رفع الصورة", error instanceof Error ? error.message : "تعذر رفع الصورة.");
    }
  };

  const save = async () => {
    try {
      // نأخذ أحدث نسخة من الخادم ونطبّق فوقها الحقول التي غيّرتها أنت فقط،
      // حتى لا نكتب فوق تعديلات أحدثت من جهاز أو صفحة أخرى (مثل اختفاء البنرات).
      const latest = ((await refresh()) as { data?: EditableAppContent } | undefined)?.data ?? baseline.current;
      const changed = (Object.keys(draft) as (keyof EditableAppContent)[]).filter((key) => draft[key] !== baseline.current[key]);
      const merged = { ...latest, ...Object.fromEntries(changed.map((key) => [key, draft[key]])) } as EditableAppContent;
      await update.mutateAsync({ content: merged });
      baseline.current = merged;
      setDraft(merged);
      await refresh();
      Alert.alert("تم الحفظ بنجاح", "تم نشر التعديلات لجميع المستخدمين الآن.");
    } catch (error) {
      Alert.alert("لم يتم الحفظ", `سبب المشكلة: ${error instanceof Error ? error.message : "تعذر الاتصال بالخادم."}`);
    }
  };

  const sendNotification = async () => {
    try {
      const result = await send.mutateAsync({ body: message, imageUrl: imageUrl || undefined });
      Alert.alert("نتيجة الإرسال", result.message);
      if (result.accepted) { setMessage(""); setImageUrl(""); }
    } catch (error) {
      Alert.alert("تعذر الإرسال", `سبب المشكلة: ${error instanceof Error ? error.message : "تعذر الإرسال الآن."}`);
    }
  };

  const updateField = (key: FieldKey, value: string) => setDraft((current) => ({ ...current, [key]: value }));

  if (!verified) return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content}><SchoolHeader title={content.controlHeaderTitle} subtitle={content.controlHeaderSubtitle} action={<BackButton />} /><SectionCard style={styles.loginCard}><View style={styles.loginIcon}><MaterialIcons name="admin-panel-settings" size={32} color={schoolColors.gold} /></View><Text style={styles.title}>دخول مسؤول المحتوى</Text><Text style={styles.hint}>{authLoading ? "جارٍ التحقق من جلسة Google..." : user ? "هذا الحساب غير مصرح له بدخول لوحة Admin." : "استخدم حساب Google المصرح به للدخول الآمن."}</Text><Action styles={styles} label={authLoading ? "جارٍ التحقق..." : "تسجيل الدخول بحساب Google"} icon="login" disabled={authLoading} onPress={() => { void startOAuthLogin(); }} /></SectionCard></ScrollView></ScreenContainer>;

  const toggle = (id: string) => setOpenId((current) => current === id ? null : id);
  const cards: DashCard[] = [
    { id: "notify", icon: "notifications-active", title: "الإشعارات", subtitle: "إرسال إشعار فوري", panel: <><TextInput value={message} onChangeText={setMessage} multiline placeholder="اكتب نص الإشعار هنا" placeholderTextColor={palette.placeholder} style={[styles.input, styles.multiline]} textAlign="right" />{imageUrl ? <Text style={styles.imageReady}>تم إرفاق صورة بالإشعار</Text> : null}<View style={styles.actionGrid}><Action styles={styles} label={imageUrl ? "تغيير الصورة" : "إرفاق صورة"} icon="image" disabled={upload.isPending} onPress={() => pickImage(setImageUrl)} /><Action styles={styles} label="إرسال للجميع" icon="send" disabled={!message.trim() || send.isPending} onPress={sendNotification} /></View></> },
    { id: "history", icon: "history", title: "سجل الإشعارات", subtitle: "عرض كل الإرسالات", onPress: () => router.push("/notification-history" as never) },
    { id: "comments", icon: "forum", title: "إدارة التعليقات", subtitle: "مراجعة وحذف التفاعلات", onPress: () => router.push("/social-moderation" as never) },
    { id: "bell", icon: "delete-sweep", title: "مسح سجل الجرس", subtitle: "على هذا الجهاز", onPress: () => { clearHistory(); Alert.alert("تم المسح", "أزيلت الإشعارات الحالية من قائمة الجرس."); } },
    ...FIELD_GROUPS.map<DashCard>((group) => ({ id: group.title, icon: group.icon, title: group.title, subtitle: group.subtitle, panel: <>{group.keys.map((key) => <EditableField key={key} fieldKey={key} value={draft[key]} styles={styles} uploadPending={upload.isPending} onChange={(value) => updateField(key, value)} onPickImage={(setUrl, aspect) => pickImage(setUrl, aspect)} />)}<Action styles={styles} label={update.isPending ? "جارٍ النشر..." : "حفظ ونشر التعديلات"} icon="publish" disabled={update.isPending || upload.isPending} onPress={save} /></> })),
    { id: "credit", icon: "code", title: "توقيع التطوير", subtitle: "إظهار أو إخفاء أو ربط التوقيع", panel: <><FooterCreditFields styles={styles} value={draft.moreFooterCredit} onChange={(value) => updateField("moreFooterCredit", value)} /><Action styles={styles} label={update.isPending ? "جارٍ النشر..." : "حفظ ونشر التعديلات"} icon="publish" disabled={update.isPending || upload.isPending} onPress={save} /></> },
  ];
  const rows: DashCard[][] = [];
  for (let index = 0; index < cards.length; index += 2) rows.push(cards.slice(index, index + 2));
  const logoutNow = () => Alert.alert("تسجيل الخروج", `سيتم تسجيل الخروج من ${user?.email ?? "الحساب"}. تقدر تدخل بحساب آخر بعدها.`, [{ text: "إلغاء", style: "cancel" }, { text: "تسجيل الخروج", style: "destructive", onPress: () => { void logout(); } }]);

  return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled"><SchoolHeader title={content.controlHeaderTitle} subtitle="إدارة مركزية سهلة وواضحة للتطبيق" action={<BackButton />} />
    <View style={styles.dashboardIntro}><View style={styles.dashboardIcon}><MaterialIcons name="dashboard-customize" size={26} color={schoolColors.onGold} /></View><View style={styles.dashboardCopy}><Text style={styles.dashboardTitle}>لوحة إدارة تطبيق إيسن</Text><Text style={styles.dashboardSubtitle}>اختر البطاقة، وستظهر إعداداتها تحتها. بعد التعديل اضغط حفظ ونشر.</Text></View></View>
    {rows.map((row, rowIndex) => <View key={rowIndex} style={styles.dashGroup}>
      <View style={styles.dashRow}>{row.map((card) => <DashboardCard key={card.id} styles={styles} card={card} open={openId === card.id} onToggle={() => card.panel ? toggle(card.id) : card.onPress?.()} />)}{row.length === 1 ? <View style={styles.dashSpacer} /> : null}</View>
      {row.map((card) => card.panel && openId === card.id ? <Animated.View key={`${card.id}-panel`} entering={FadeInDown.duration(220)}><SectionCard style={styles.panelCard}><CardHeading styles={styles} icon={card.icon} title={card.title} subtitle={card.subtitle} />{card.panel}</SectionCard></Animated.View> : null)}
    </View>)}
    <SectionCard style={styles.publishCard}><View style={styles.publishIcon}><MaterialIcons name="publish" size={24} color={schoolColors.gold} /></View><View style={styles.publishCopy}><Text style={styles.publishTitle}>نشر كل التعديلات</Text><Text style={styles.hint}>سيتم تطبيق النصوص والبنرات والإعدادات على جميع المستخدمين.</Text></View><Action styles={styles} label={update.isPending ? "جارٍ النشر..." : "حفظ ونشر التعديلات"} icon="publish" disabled={update.isPending || upload.isPending} onPress={save} /></SectionCard>
    <Pressable accessibilityRole="button" onPress={logoutNow} style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}><MaterialIcons name="logout" size={19} color={palette.red} /><View style={styles.logoutCopy}><Text style={styles.logoutText}>تسجيل الخروج</Text>{user?.email ? <Text numberOfLines={1} style={styles.logoutEmail}>{user.email}</Text> : null}</View></Pressable>
  </ScrollView></ScreenContainer>;
}

function CardHeading({ styles, icon, title, subtitle }: { styles: typeof baseStyles; icon: keyof typeof MaterialIcons.glyphMap; title: string; subtitle: string }) { return <View style={styles.cardHeading}><View style={styles.cardHeadingIcon}><MaterialIcons name={icon} size={21} color={schoolColors.gold} /></View><View style={styles.cardHeadingCopy}><Text style={styles.section}>{title}</Text><Text style={styles.hint}>{subtitle}</Text></View></View>; }
function UtilityCard({ styles, icon, title, subtitle, onPress }: { styles: typeof baseStyles; icon: keyof typeof MaterialIcons.glyphMap; title: string; subtitle: string; onPress: () => void }) { return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.utilityCard, pressed && styles.pressed]}><View style={styles.utilityIcon}><MaterialIcons name={icon} size={22} color={schoolColors.gold} /></View><Text style={styles.utilityTitle}>{title}</Text><Text style={styles.utilitySubtitle}>{subtitle}</Text><MaterialIcons name="chevron-left" size={20} color={schoolColors.muted} /></Pressable>; }
function Action({ styles, label, icon, disabled, onPress }: { styles: typeof baseStyles; label: string; icon: keyof typeof MaterialIcons.glyphMap; disabled?: boolean; onPress: () => void }) { return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, (pressed || disabled) && styles.pressed]}><MaterialIcons name={icon} size={18} color={schoolColors.onGold} /><Text style={styles.buttonText}>{label}</Text></Pressable>; }
function EditableField({ fieldKey, value, styles, uploadPending, onChange, onPickImage }: { fieldKey: FieldKey; value: string; styles: typeof baseStyles; uploadPending: boolean; onChange: (value: string) => void; onPickImage: (setUrl: (value: string) => void, aspect?: [number, number]) => void }) { const palette = useSchoolColors(); if (fieldKey === "electronicFormsButtons") return <ElectronicFormsEditor value={value} styles={styles} onChange={onChange} />; const isImage = fieldKey.endsWith("ImageUrl"); const isMultiline = fieldKey.includes("Body") || fieldKey.includes("Message") || fieldKey.includes("Text") || fieldKey.includes("Caption") || fieldKey === "updateReleaseNotes"; const isCardToggle = fieldKey.endsWith("CardEnabled"); const isSocialToggle = fieldKey === "socialInteractionsEnabled"; const isUpdateToggle = fieldKey === "updateEnabled"; const isJobsStatus = fieldKey === "jobsStatus"; const isEnabled = isServiceCardEnabled(value); const toggleLabel = isSocialToggle ? (isEnabled ? "إيقاف التفاعلات" : "تشغيل التفاعلات") : isUpdateToggle ? (isEnabled ? "إيقاف التحديثات" : "تشغيل التحديثات") : (isEnabled ? "إيقاف البطاقة" : "تشغيل البطاقة"); return <View style={styles.field}><View style={styles.fieldHeader}><Text style={styles.label}>{labels[fieldKey]}</Text>{isCardToggle || isSocialToggle || isUpdateToggle ? <Text style={styles.statusBadge}>{isEnabled ? "مفعلة" : "متوقفة"}</Text> : null}{isJobsStatus ? <Text style={styles.statusBadge}>{value === "open" ? "مفتوحة" : "متوقفة"}</Text> : null}</View>{isCardToggle || isSocialToggle || isUpdateToggle ? <Action styles={styles} label={toggleLabel} icon={isEnabled ? "visibility-off" : "visibility"} onPress={() => onChange(isEnabled ? "false" : "true")} /> : isJobsStatus ? <Action styles={styles} label={value === "open" ? "إيقاف صفحة التوظيف" : "تشغيل صفحة التوظيف"} icon={value === "open" ? "pause-circle-outline" : "play-circle-outline"} onPress={() => onChange(value === "open" ? "closed" : "open")} /> : <>{isImage && value ? <BannerPreview styles={styles} uri={value} /> : null}{isImage ? <Action styles={styles} label={value ? "تغيير الصورة" : "اختيار صورة"} icon="image" disabled={uploadPending} onPress={() => onPickImage(onChange, [16, 7])} /> : null}<TextInput value={value} onChangeText={onChange} multiline={isMultiline} placeholderTextColor={palette.placeholder} style={[styles.input, isMultiline && styles.multiline]} textAlign="right" /></>}</View>; }

function ElectronicFormsEditor({ value, styles, onChange }: { value: string; styles: typeof baseStyles; onChange: (value: string) => void }) {
  const [buttons, setButtons] = useState<ElectronicFormButton[]>(() => parseElectronicFormButtons(value));
  useEffect(() => setButtons(parseElectronicFormButtons(value)), [value]);
  const update = (next: ElectronicFormButton[]) => { setButtons(next); onChange(JSON.stringify(next)); };
  const updateItem = (index: number, key: keyof ElectronicFormButton, nextValue: string) => update(buttons.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: nextValue } : item));
  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= buttons.length || from === to) return;
    const next = [...buttons];
    const [moved] = next.splice(from, 1);
    if (moved) next.splice(to, 0, moved);
    update(next);
  };
  return <View style={styles.formsEditor}>
    <Text style={styles.dragHint}>اسحب مقبض التحريك لترتيب الأزرار، ثم اضغط حفظ ونشر.</Text>
    {buttons.map((button, index) => <DraggableFormRow key={button.id || `${index}`} button={button} index={index} total={buttons.length} styles={styles} onChange={(key, nextValue) => updateItem(index, key, nextValue)} onMove={(to) => moveItem(index, to)} onRemove={() => update(buttons.filter((_, itemIndex) => itemIndex !== index))} />)}
    <Action styles={styles} label="إضافة زر جديد" icon="add" onPress={() => update([...buttons, { id: `form-${Date.now()}`, label: "زر جديد", url: "https://" }])} />
  </View>;
}

function DraggableFormRow({ button, index, total, styles, onChange, onMove, onRemove }: { button: ElectronicFormButton; index: number; total: number; styles: typeof baseStyles; onChange: (key: keyof ElectronicFormButton, value: string) => void; onMove: (to: number) => void; onRemove: () => void }) { const palette = useSchoolColors();
  const dragY = useRef(new RNAnimated.Value(0)).current;
  const startIndex = useRef(index);
  const rowHeight = 188;
  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 4,
    onPanResponderGrant: () => { startIndex.current = index; dragY.setValue(0); },
    onPanResponderMove: (_, gesture) => dragY.setValue(gesture.dy),
    onPanResponderRelease: (_, gesture) => {
      const offset = Math.round(gesture.dy / rowHeight);
      onMove(Math.max(0, Math.min(total - 1, startIndex.current + offset)));
      RNAnimated.spring(dragY, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
    },
    onPanResponderTerminate: () => RNAnimated.spring(dragY, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start(),
  })).current;
  return <RNAnimated.View style={[styles.formEditorRow, { transform: [{ translateY: dragY }] }]}><View style={styles.formEditorHeader}><Text style={styles.formEditorIndex}>الزر {index + 1}</Text><View {...panResponder.panHandlers} accessibilityRole="button" accessibilityLabel="سحب لترتيب الزر" style={styles.dragHandle}><MaterialIcons name="drag-indicator" size={22} color={schoolColors.gold} /><Text style={styles.dragHandleText}>سحب</Text></View></View><TextInput value={button.label} onChangeText={(nextValue) => onChange("label", nextValue)} placeholder="اسم الزر" placeholderTextColor={palette.placeholder} style={styles.input} textAlign="right" /><TextInput value={button.url} onChangeText={(nextValue) => onChange("url", nextValue)} placeholder="الرابط: /register أو https://..." placeholderTextColor={palette.placeholder} style={styles.input} autoCapitalize="none" autoCorrect={false} textAlign="left" /><Pressable accessibilityRole="button" onPress={onRemove} style={({ pressed }) => [styles.removeFormButton, pressed && styles.pressed]}><MaterialIcons name="delete-outline" size={18} color={schoolColors.red} /><Text style={styles.removeFormText}>حذف الزر</Text></Pressable></RNAnimated.View>;
}

function BannerPreview({ styles, uri }: { styles: typeof baseStyles; uri: string }) { const [failed, setFailed] = useState(false); useEffect(() => setFailed(false), [uri]); return <View style={styles.bannerPreview}>{failed ? <View style={styles.previewFallback}><MaterialIcons name="broken-image" size={28} color={schoolColors.muted} /><Text style={styles.previewFallbackText}>تعذر تحميل الصورة</Text></View> : <Image source={{ uri: appStorageUrl(uri) }} contentFit="cover" cachePolicy="none" transition={180} onError={() => setFailed(true)} style={StyleSheet.absoluteFill} />}<Text style={styles.previewLabel}>{failed ? "تحقق من رابط الصورة" : "معاينة حية للبنر"}</Text></View>; }

const baseStyles = StyleSheet.create({ fieldRow: { alignItems: "center", flexDirection: "row", gap: 12, justifyContent: "space-between" }, content: { gap: 14, paddingBottom: 52, paddingTop: 14 }, loginCard: { alignItems: "center", gap: 13, padding: 22 }, loginIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 18, height: 64, justifyContent: "center", width: 64 }, dashboardIntro: { alignItems: "center", backgroundColor: schoolColors.gold, borderRadius: 22, flexDirection: "row-reverse", gap: 12, padding: 16 }, dashboardIcon: { alignItems: "center", backgroundColor: "rgba(7,26,51,0.12)", borderRadius: 16, height: 50, justifyContent: "center", width: 50 }, dashboardCopy: { flex: 1, gap: 3 }, dashboardTitle: { color: schoolColors.onGold, fontSize: 16, fontWeight: "900", textAlign: "left" }, dashboardSubtitle: { color: schoolColors.onGold, fontSize: 11, lineHeight: 17, textAlign: "left" }, actionCard: { gap: 13, padding: 16 }, cardHeading: { alignItems: "center", flexDirection: "row-reverse", gap: 11 }, cardHeadingIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 13, height: 42, justifyContent: "center", width: 42 }, cardHeadingCopy: { flex: 1, gap: 2 }, actionGrid: { flexDirection: "row-reverse", gap: 9 }, utilityGrid: { flexDirection: "row-reverse", gap: 10 }, utilityCard: { alignItems: "flex-end", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 18, borderWidth: 1, flex: 1, gap: 5, minHeight: 126, padding: 14 }, utilityIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 12, height: 38, justifyContent: "center", marginBottom: 4, width: 38 }, utilityTitle: { color: schoolColors.white, fontSize: 13, fontWeight: "900", textAlign: "left" }, utilitySubtitle: { color: schoolColors.muted, fontSize: 10, textAlign: "left" }, groupCard: { gap: 13, padding: 16 }, publishCard: { gap: 12, padding: 16 }, publishIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 13, height: 42, justifyContent: "center", width: 42 }, publishCopy: { gap: 3 }, formsEditor: { gap: 10 }, dragHint: { color: schoolColors.muted, fontSize: 11, lineHeight: 18, textAlign: "left" }, formEditorHeader: { alignItems: "center", flexDirection: "row-reverse", justifyContent: "space-between" }, dragHandle: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 9, flexDirection: "row-reverse", gap: 4, paddingHorizontal: 8, paddingVertical: 5 }, dragHandleText: { color: schoolColors.gold, fontSize: 10, fontWeight: "900" }, formEditorRow: { backgroundColor: "#102A46", borderColor: schoolColors.border, borderRadius: 15, borderWidth: 1, gap: 8, padding: 11 }, formEditorIndex: { color: schoolColors.gold, fontSize: 11, fontWeight: "900", textAlign: "left" }, removeFormButton: { alignItems: "center", alignSelf: "flex-start", flexDirection: "row-reverse", gap: 5, paddingVertical: 4 }, removeFormText: { color: schoolColors.red, fontSize: 11, fontWeight: "800" }, publishTitle: { color: schoolColors.gold, fontSize: 16, fontWeight: "900", textAlign: "left" }, title: { color: schoolColors.white, fontSize: 18, fontWeight: "900", textAlign: "center" }, section: { color: schoolColors.gold, fontSize: 15, fontWeight: "900", textAlign: "left" }, hint: { color: schoolColors.muted, fontSize: 11, lineHeight: 18, textAlign: "left" }, input: { backgroundColor: "#102A46", borderColor: schoolColors.border, borderRadius: 13, borderWidth: 1, color: schoolColors.white, fontSize: 12, minHeight: 46, paddingHorizontal: 12, paddingVertical: 10 }, multiline: { minHeight: 82, textAlignVertical: "top" }, field: { gap: 7 }, fieldHeader: { alignItems: "center", flexDirection: "row-reverse", justifyContent: "space-between" }, label: { color: schoolColors.white, flex: 1, fontSize: 11, fontWeight: "800", textAlign: "left" }, statusBadge: { backgroundColor: schoolColors.paleBlue, borderRadius: 9, color: schoolColors.gold, fontSize: 9, fontWeight: "900", overflow: "hidden", paddingHorizontal: 8, paddingVertical: 4 }, bannerPreview: { backgroundColor: "#102A46", borderColor: schoolColors.border, borderRadius: 13, borderWidth: 1, height: 130, overflow: "hidden", position: "relative" }, previewFallback: { alignItems: "center", flex: 1, gap: 5, justifyContent: "center" }, previewFallbackText: { color: schoolColors.muted, fontSize: 11 }, previewLabel: { alignSelf: "flex-start", backgroundColor: "rgba(7,26,51,0.75)", borderRadius: 10, color: schoolColors.white, fontSize: 10, fontWeight: "800", margin: 8, paddingHorizontal: 8, paddingVertical: 4 }, button: { alignItems: "center", backgroundColor: schoolColors.gold, borderRadius: 13, flex: 1, flexDirection: "row", gap: 7, justifyContent: "center", minHeight: 46, paddingHorizontal: 13 }, buttonText: { color: schoolColors.onGold, fontSize: 12, fontWeight: "900" }, imageReady: { color: schoolColors.green, fontSize: 11, fontWeight: "800", textAlign: "left" }, pressed: { opacity: 0.7 }, dashGroup: { gap: 10 }, dashRow: { flexDirection: "row", gap: 10 }, dashSpacer: { flex: 1 }, dashCard: { alignItems: "flex-start", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 20, borderWidth: 1, flex: 1, gap: 4, minHeight: 138, padding: 14 }, dashCardOpen: { borderColor: schoolColors.gold, borderWidth: 1.5 }, dashCardTop: { alignItems: "center", alignSelf: "stretch", flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }, dashIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 14, height: 44, justifyContent: "center", width: 44 }, dashIconOpen: { backgroundColor: schoolColors.gold }, dashTitle: { color: schoolColors.white, fontSize: 13.5, fontWeight: "900", textAlign: "left" }, dashSubtitle: { color: schoolColors.muted, fontSize: 10.5, lineHeight: 16, textAlign: "left" }, panelCard: { gap: 13, padding: 16 }, footerFields: { gap: 13 }, logoutButton: { alignItems: "center", borderColor: schoolColors.red, borderRadius: 16, borderWidth: 1, flexDirection: "row", gap: 11, justifyContent: "center", minHeight: 54, paddingHorizontal: 16 }, logoutCopy: { alignItems: "flex-start" }, logoutText: { color: schoolColors.red, fontSize: 13, fontWeight: "900" }, logoutEmail: { color: schoolColors.muted, fontSize: 10, marginTop: 1, maxWidth: 220 } });


function FooterCreditFields({ styles, value, onChange }: { styles: typeof baseStyles; value: string; onChange: (value: string) => void }) {
  const credit = parseFooterCredit(value);
  const update = (patch: Partial<typeof credit>) => onChange(serializeFooterCredit({ ...credit, ...patch }));
  const invalidUrl = credit.url.trim() !== "" && !isSafeCreditUrl(credit.url);
  return (
    <View style={styles.footerFields}>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>إظهار التوقيع في التطبيق</Text>
        <Switch value={credit.visible} onValueChange={(visible) => update({ visible })} trackColor={{ false: schoolColors.border, true: `${schoolColors.gold}99` }} thumbColor={credit.visible ? schoolColors.gold : schoolColors.muted} />
      </View>
      <Text style={styles.label}>نص التوقيع</Text>
      <TextInput value={credit.text} onChangeText={(text) => onChange(serializeFooterCredit({ ...credit, text }))} placeholder="صمم بواسطة سومر تك" placeholderTextColor={schoolColors.muted} style={styles.input} />
      <Text style={styles.label}>الرابط عند الضغط على التوقيع</Text>
      <TextInput value={credit.url} onChangeText={(url) => onChange(serializeFooterCredit({ ...credit, url }))} placeholder="https://..." placeholderTextColor={schoolColors.muted} autoCapitalize="none" autoCorrect={false} keyboardType="url" style={styles.input} />
      <Text style={[styles.hint, invalidUrl && { color: schoolColors.red }]}>{invalidUrl ? "الرابط يجب أن يبدأ بـ https:// أو tel: أو mailto: وإلا لن يفتح." : "اتركه فارغاً ليظهر التوقيع نصاً فقط بدون رابط."}</Text>
    </View>
  );
}

type DashCard = { id: string; icon: keyof typeof MaterialIcons.glyphMap; title: string; subtitle: string; panel?: ReactNode; onPress?: () => void };
function DashboardCard({ styles, card, open, onToggle }: { styles: typeof baseStyles; card: DashCard; open: boolean; onToggle: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ expanded: card.panel ? open : undefined }} onPress={onToggle} style={({ pressed }) => [styles.dashCard, open && styles.dashCardOpen, pressed && styles.pressed]}>
    <View style={styles.dashCardTop}><View style={[styles.dashIcon, open && styles.dashIconOpen]}><MaterialIcons name={card.icon} size={23} color={open ? schoolColors.onGold : schoolColors.gold} /></View><MaterialIcons name={card.panel ? (open ? "expand-less" : "expand-more") : "chevron-left"} size={22} color={open ? schoolColors.gold : schoolColors.muted} /></View>
    <Text numberOfLines={2} style={styles.dashTitle}>{card.title}</Text>
    <Text numberOfLines={2} style={styles.dashSubtitle}>{card.subtitle}</Text>
  </Pressable>;
}
