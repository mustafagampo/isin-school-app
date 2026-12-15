import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { MaterialIcons } from "@/components/app-icon";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { BackButton, SchoolHeader, schoolColors, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContent } from "@/lib/app-content-provider";
import { submitJobApplication, type JobApplicationForm, type PickedFormImage, validateJobApplication } from "@/lib/transport-forms";
import { SchoolSelectField, type SelectOption } from "@/components/school-select-field";
import { useSchoolColors, useSchoolStyles } from "@/lib/school-theme";
import { SubmissionSuccessModal } from "@/components/submission-success-modal";
import { useRouter } from "expo-router";

const EMPTY_FORM: JobApplicationForm = { fullName: "", birthDate: "", phone: "", maritalStatus: "", specialization: "", address: "", experience: "" };
const MARITAL_OPTIONS: SelectOption[] = ["أعزب", "متزوج", "منفصل", "أرمل"].map((item) => ({ label: item, value: item }));
const SPECIALIZATION_OPTIONS: SelectOption[] = ["لغة عربية", "لغة إنكليزية", "الرياضيات", "العلوم", "الاجتماعيات", "التربية الفنية", "التربية الرياضية", "إرشاد تربوي", "عامل خدمات", "موظف إداري"].map((item) => ({ label: item, value: item }));

export default function JobsScreen() {
  const { content } = useAppContent();
  const router = useRouter();
  const [form, setForm] = useState<JobApplicationForm>(EMPTY_FORM);
  const [photo, setPhoto] = useState<PickedFormImage | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const styles = useSchoolStyles(baseStyles);
  const update = (key: keyof JobApplicationForm, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.78 });
    if (result.canceled) return;
    const asset = result.assets[0];
    setPhoto({ uri: asset.uri, fileName: asset.fileName, mimeType: asset.mimeType, fileSize: asset.fileSize });
  };

  const submit = async () => {
    const validation = validateJobApplication(form, photo);
    if (validation) return Alert.alert("بيانات تحتاج للمراجعة", validation);
    setSubmitting(true);
    try {
      const result = await submitJobApplication(form, photo);
      setForm(EMPTY_FORM); setPhoto(null);
      setSuccessMessage(result.message || "تم استلام طلب التقديم بنجاح. ستتواصل الإدارة معك عند مراجعة الطلب.");
    } catch (error) {
      Alert.alert("تعذر إرسال الطلب", error instanceof Error ? error.message : "حدث خطأ غير متوقع. يرجى المحاولة لاحقًا.");
    } finally { setSubmitting(false); }
  };

  if (content.jobsStatus !== "open") return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content}><SchoolHeader title={content.jobsHeaderTitle} subtitle={content.jobsHeaderSubtitle} action={<BackButton />} /><SectionCard style={styles.closed}><View style={styles.lockIcon}><MaterialIcons name="pause-circle-outline" size={46} color={schoolColors.gold} /></View><Text style={styles.closedTitle}>التقديم متوقف حاليًا</Text><Text style={styles.closedText}>{content.jobsClosedMessage}</Text></SectionCard></ScrollView></ScreenContainer>;

  return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}><SchoolHeader title={content.jobsHeaderTitle} subtitle={content.jobsHeaderSubtitle} action={<BackButton />} /><SectionCard style={styles.hero}><View style={styles.heroIcon}><MaterialIcons name="work-outline" size={26} color={schoolColors.gold} /></View><View style={styles.heroCopy}><Text style={styles.heroTitle}>استمارة التقديم للوظائف</Text><Text style={styles.heroText}>أكمل البيانات بدقة. الحقول المعلّمة بعلامة * مطلوبة، والصورة الشخصية اختيارية.</Text></View></SectionCard><SectionCard style={styles.formCard}><Field label="الاسم الثلاثي *" value={form.fullName} onChangeText={(value) => update("fullName", value)} placeholder="اكتب اسمك الكامل هنا..." /><Field label="المواليد *" value={form.birthDate} onChangeText={(value) => update("birthDate", value)} placeholder="مثال: 1995-08-20" keyboardType="numbers-and-punctuation" /><Field label="رقم الهاتف *" value={form.phone} onChangeText={(value) => update("phone", value)} placeholder="078XXXXXXXX" keyboardType="phone-pad" /><SchoolSelectField label="الحالة الاجتماعية" value={form.maritalStatus} options={MARITAL_OPTIONS} onChange={(value) => update("maritalStatus", value)} placeholder="-- اختر الحالة --" required /><SchoolSelectField label="الاختصاص" value={form.specialization} options={SPECIALIZATION_OPTIONS} onChange={(value) => update("specialization", value)} placeholder="-- اختر الاختصاص --" required /><Field label="عنوان السكن (بالتفصيل) *" value={form.address} onChangeText={(value) => update("address", value)} placeholder="المحافظة - القضاء - الحي..." multiline /><Field label="عدد سنوات الخبرة (إن وجدت)" value={form.experience} onChangeText={(value) => update("experience", value)} placeholder="مثال: 3 سنوات..." /><Text style={styles.label}>الصورة الشخصية (اختيارية)</Text><View style={styles.photoRow}>{photo ? <Image source={{ uri: photo.uri }} style={styles.photo} contentFit="cover" /> : <View style={styles.photoPlaceholder}><MaterialIcons name="person-outline" size={31} color={schoolColors.muted} /></View>}<View style={styles.photoActions}><Pressable accessibilityRole="button" onPress={pickPhoto} style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}><MaterialIcons name="add-a-photo" size={18} color={schoolColors.gold} /><Text style={styles.photoButtonText}>{photo ? "تغيير الصورة" : "اختيار صورة"}</Text></Pressable>{photo ? <Pressable accessibilityRole="button" onPress={() => setPhoto(null)} style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]}><Text style={styles.removeText}>إزالة الصورة</Text></Pressable> : null}</View></View><Pressable accessibilityRole="button" disabled={submitting} onPress={submit} style={({ pressed }) => [styles.submit, (pressed || submitting) && styles.pressed, submitting && styles.disabled]}><MaterialIcons name="send" size={20} color={schoolColors.onGold} /><Text style={styles.submitText}>{submitting ? "يجري إرسال الطلب..." : content.jobsSubmitLabel}</Text></Pressable></SectionCard></ScrollView><SubmissionSuccessModal visible={Boolean(successMessage)} title="تم إرسال طلب التوظيف" message={successMessage} onClose={() => { setSuccessMessage(""); router.replace("/(tabs)"); }} /></ScreenContainer>;
}

function Field({ label, value, onChangeText, placeholder, multiline, keyboardType }: { label: string; value: string; onChangeText: (value: string) => void; placeholder: string; multiline?: boolean; keyboardType?: "default" | "phone-pad" | "numbers-and-punctuation" }) { const palette = useSchoolColors(); const styles = useSchoolStyles(baseStyles); return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={palette.placeholder} keyboardType={keyboardType} multiline={multiline} textAlign="right" style={[styles.input, multiline && styles.inputMultiline]} /></View>; }

const baseStyles = StyleSheet.create({ content: { gap: 14, paddingBottom: 128, paddingTop: 10 }, hero: { alignItems: "flex-start", flexDirection: "row", gap: 12, padding: 15 }, heroIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 15, height: 51, justifyContent: "center", width: 51 }, heroCopy: { flex: 1 }, heroTitle: { color: schoolColors.ink, fontSize: 16, fontWeight: "900", textAlign: "left" }, heroText: { color: schoolColors.muted, fontSize: 12, lineHeight: 19, marginTop: 4, textAlign: "left" }, formCard: { padding: 16 }, field: { marginBottom: 14 }, label: { color: schoolColors.ink, fontSize: 13, fontWeight: "900", marginBottom: 7, textAlign: "left" }, input: { backgroundColor: schoolColors.canvas, borderColor: schoolColors.border, borderRadius: 13, borderWidth: 1, color: schoolColors.ink, fontSize: 14, minHeight: 48, paddingHorizontal: 13, paddingVertical: 10 }, inputMultiline: { minHeight: 82, textAlignVertical: "top" }, photoRow: { alignItems: "center", backgroundColor: schoolColors.canvas, borderColor: schoolColors.border, borderRadius: 15, borderWidth: 1, flexDirection: "row", gap: 12, marginBottom: 18, padding: 10 }, photo: { borderRadius: 11, height: 66, width: 66 }, photoPlaceholder: { alignItems: "center", backgroundColor: schoolColors.surface, borderRadius: 11, height: 66, justifyContent: "center", width: 66 }, photoActions: { alignItems: "flex-end", flex: 1, gap: 8 }, photoButton: { alignItems: "center", flexDirection: "row", gap: 6 }, photoButtonText: { color: schoolColors.gold, fontSize: 12, fontWeight: "900" }, removeButton: { paddingVertical: 2 }, removeText: { color: schoolColors.red, fontSize: 11, fontWeight: "800" }, submit: { alignItems: "center", backgroundColor: schoolColors.gold, borderRadius: 15, flexDirection: "row", gap: 8, justifyContent: "center", minHeight: 53, paddingHorizontal: 16 }, submitText: { color: schoolColors.onGold, fontSize: 14, fontWeight: "900" }, disabled: { opacity: 0.62 }, pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] }, closed: { alignItems: "center", gap: 11, marginTop: 22, padding: 25 }, lockIcon: { alignItems: "center", backgroundColor: schoolColors.paleGold, borderRadius: 999, height: 88, justifyContent: "center", width: 88 }, closedTitle: { color: schoolColors.ink, fontSize: 19, fontWeight: "900" }, closedText: { color: schoolColors.muted, fontSize: 13, lineHeight: 22, textAlign: "center" } });
