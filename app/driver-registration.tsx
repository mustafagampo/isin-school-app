import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BackButton, PrimaryButton, SchoolHeader, schoolColors, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { type DriverRegistrationForm, type PickedFormImage, submitDriverRegistration, validateDriverRegistration } from "@/lib/transport-forms";
import { useAppContent } from "@/lib/app-content-provider";
import { useSchoolStyles } from "@/lib/school-theme";

const INITIAL_FORM: DriverRegistrationForm = { driverName: "", phone: "", carType: "", address: "", registrationStatus: "", commitment: "" };

export default function DriverRegistrationScreen() {
  const router = useRouter();
  const { content } = useAppContent();
  const [form, setForm] = useState<DriverRegistrationForm>(INITIAL_FORM);
  const [nationalId, setNationalId] = useState<PickedFormImage | null>(null);
  const [carRegistration, setCarRegistration] = useState<PickedFormImage | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const styles = useSchoolStyles(baseStyles);
  const set = (field: keyof DriverRegistrationForm) => (value: string) => setForm((current) => ({ ...current, [field]: value }));

  const pickImage = async (title: string, onSelect: (image: PickedFormImage) => void) => {
    const fromLibrary = async () => { const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [4, 3], quality: 0.75 }); if (!result.canceled) onSelect(result.assets[0]); };
    const fromCamera = async () => { const permission = await ImagePicker.requestCameraPermissionsAsync(); if (permission.status !== "granted") { Alert.alert("إذن الكاميرا", "يلزم السماح للكاميرا لالتقاط صورة المستند."); return; } const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [4, 3], quality: 0.75 }); if (!result.canceled) onSelect(result.assets[0]); };
    Alert.alert(title, "اختر طريقة إضافة صورة المستند.", [{ text: "إلغاء", style: "cancel" }, { text: "التقاط بالكاميرا", onPress: fromCamera }, { text: "اختيار من الجهاز", onPress: fromLibrary }]);
  };

  const send = async () => {
    const error = validateDriverRegistration(form, nationalId, carRegistration);
    if (error) { Alert.alert("تحقق من البيانات", error); return; }
    if (!nationalId || !carRegistration) return;
    try { setSubmitting(true); const result = await submitDriverRegistration(form, nationalId, carRegistration); Alert.alert("تم إرسال الطلب", result.message, [{ text: "حسنًا", onPress: () => router.replace("/(tabs)" as never) }]); } catch (submissionError) { Alert.alert("تعذر الإرسال", submissionError instanceof Error ? submissionError.message : "حدث خطأ غير متوقع."); } finally { setSubmitting(false); }
  };

  return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
    <SchoolHeader title={content.driverHeaderTitle} subtitle={content.driverHeaderSubtitle} action={<BackButton />} />
    <View style={styles.hero}><View style={styles.heroIcon}><MaterialIcons name="directions-bus" color={schoolColors.gold} size={34} /></View><Text style={styles.heroTitle}>انضم إلى أسطول النقل المدرسي</Text><Text style={styles.heroText}>سجل بياناتك لتراجعها الإدارة والتواصل معك عند اكتمال الإجراءات.</Text></View>
    <SectionCard style={styles.section}><Text style={styles.sectionTitle}>بيانات السائق والسيارة</Text><Field label="الاسم الثلاثي" value={form.driverName} onChangeText={set("driverName")} required placeholder="اكتب اسمك الكامل هنا..." /><Field label="رقم الهاتف (واتساب)" value={form.phone} onChangeText={set("phone")} required keyboardType="phone-pad" placeholder="078XXXXXXXX" /><Field label="نوع السيارة وموديلها" value={form.carType} onChangeText={set("carType")} required placeholder="مثال: باص 14 راكب، ستاركس 2020" /><Field label="عنوان السكن" value={form.address} onChangeText={set("address")} required placeholder="مثال: الديوانية، حي الجامعة" />
      <ChoiceRow label="سنوية السيارة باسمك؟" value={form.registrationStatus} onChange={set("registrationStatus")} options={["نعم، السنوية باسمي", "لا، ليست باسمي"]} />
      <ChoiceRow label="هل أنت مستعد للالتزام طيلة العام الدراسي؟" value={form.commitment} onChange={set("commitment")} options={["نعم، مستعد للالتزام", "لا"]} />
    </SectionCard>
    <SectionCard style={styles.section}><Text style={styles.sectionTitle}>المستمسكات المطلوبة</Text><Text style={styles.helper}>تُستخدم الصور للمراجعة الإدارية فقط، ويجب أن تكون واضحة ومقروءة.</Text><ImageField label="الهوية الوطنية — الجهة الأمامية" image={nationalId} onPress={() => pickImage("الهوية الوطنية", setNationalId)} /><ImageField label="سنوية السيارة — الجهة الأمامية" image={carRegistration} onPress={() => pickImage("سنوية السيارة", setCarRegistration)} /></SectionCard>
    <PrimaryButton label={submitting ? "جاري إرسال الطلب" : "إرسال طلب التسجيل"} icon="send" disabled={submitting} onPress={send} />
  </ScrollView></ScreenContainer>;
}

function Field({ label, value, onChangeText, required = false, keyboardType = "default", placeholder }: { label: string; value: string; onChangeText: (value: string) => void; required?: boolean; keyboardType?: "default" | "phone-pad"; placeholder?: string }) { const styles = useSchoolStyles(baseStyles); return <View style={styles.field}><Text style={styles.label}>{label}{required ? <Text style={styles.required}> *</Text> : null}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#7D91AA" keyboardType={keyboardType} style={styles.input} textAlign="right" /></View>; }
function ChoiceRow({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) { const styles = useSchoolStyles(baseStyles); return <View style={styles.field}><Text style={styles.label}>{label} <Text style={styles.required}>*</Text></Text><View style={styles.choiceList}>{options.map((option) => <Pressable key={option} accessibilityRole="button" onPress={() => onChange(option)} style={({ pressed }) => [styles.choice, value === option && styles.choiceSelected, pressed && styles.pressed]}><MaterialIcons name={value === option ? "check-circle" : "radio-button-unchecked"} size={19} color={value === option ? schoolColors.gold : schoolColors.muted} /><Text style={[styles.choiceText, value === option && styles.choiceTextSelected]}>{option}</Text></Pressable>)}</View></View>; }
function ImageField({ label, image, onPress }: { label: string; image: PickedFormImage | null; onPress: () => void }) { const styles = useSchoolStyles(baseStyles); return <View style={styles.imageField}><Text style={styles.label}>{label} <Text style={styles.required}>*</Text></Text><Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.imagePicker, pressed && styles.pressed]}>{image ? <Image source={{ uri: image.uri }} style={styles.documentImage} /> : <MaterialIcons name="add-a-photo" size={34} color={schoolColors.gold} />}<Text style={styles.imagePickerText}>{image ? "تغيير الصورة" : "التقاط أو اختيار صورة"}</Text></Pressable></View>; }

const baseStyles = StyleSheet.create({ content: { gap: 14, paddingBottom: 46, paddingTop: 14 }, hero: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 26, borderWidth: 1, gap: 9, padding: 22 }, heroIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 22, height: 58, justifyContent: "center", width: 58 }, heroTitle: { color: schoolColors.white, fontSize: 20, fontWeight: "900" }, heroText: { color: schoolColors.muted, fontSize: 12, lineHeight: 20, textAlign: "center" }, section: { gap: 14 }, sectionTitle: { color: schoolColors.white, fontSize: 18, fontWeight: "900", textAlign: "right" }, helper: { color: schoolColors.muted, fontSize: 12, lineHeight: 20, textAlign: "right" }, field: { gap: 7 }, label: { color: schoolColors.white, fontSize: 13, fontWeight: "800", textAlign: "left" }, required: { color: schoolColors.red }, input: { backgroundColor: "#0B2544", borderColor: schoolColors.border, borderRadius: 14, borderWidth: 1, color: schoolColors.white, fontSize: 14, minHeight: 51, paddingHorizontal: 14 }, choiceList: { gap: 8 }, choice: { alignItems: "center", backgroundColor: "#0B2544", borderColor: schoolColors.border, borderRadius: 14, borderWidth: 1, flexDirection: "row", gap: 9, minHeight: 47, paddingHorizontal: 13 }, choiceSelected: { borderColor: schoolColors.gold, backgroundColor: "#1A3356" }, choiceText: { color: schoolColors.muted, flex: 1, fontSize: 12, fontWeight: "700", textAlign: "right" }, choiceTextSelected: { color: schoolColors.white }, imageField: { gap: 7 }, imagePicker: { alignItems: "center", backgroundColor: "#0B2544", borderColor: schoolColors.gold, borderRadius: 16, borderStyle: "dashed", borderWidth: 1.2, gap: 8, justifyContent: "center", minHeight: 132, overflow: "hidden", padding: 12 }, imagePickerText: { color: schoolColors.muted, fontSize: 12, fontWeight: "800" }, documentImage: { height: 112, resizeMode: "cover", width: "100%" }, pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] } });
