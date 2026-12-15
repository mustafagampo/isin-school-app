import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BackButton, PrimaryButton, SchoolHeader, schoolColors, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { type StudentTransferForm, submitStudentTransfer, validateStudentTransfer } from "@/lib/student-transfer";
import { useAppContent } from "@/lib/app-content-provider";
import { SchoolSelectField, type SelectOption } from "@/components/school-select-field";
import { useSchoolStyles } from "@/lib/school-theme";

const CLASSES = ["الصف الأول الابتدائي", "الصف الثاني الابتدائي", "الصف الثالث الابتدائي", "الصف الرابع الابتدائي", "الصف الخامس الابتدائي", "الصف السادس الابتدائي"];
const CLASS_OPTIONS: SelectOption[] = CLASSES.map((value) => ({ label: value, value }));

export default function StudentTransferScreen() {
  const router = useRouter();
  const { content } = useAppContent();
  const [form, setForm] = useState<StudentTransferForm>({ studentName: "", phone: "", nextClass: "", targetSchool: "", reason: "" });
  const [submitting, setSubmitting] = useState(false);
  const styles = useSchoolStyles(baseStyles);
  const set = (field: keyof StudentTransferForm) => (value: string) => setForm((current) => ({ ...current, [field]: value }));
  const send = async () => {
    const error = validateStudentTransfer(form);
    if (error) { Alert.alert("تحقق من البيانات", error); return; }
    try {
      setSubmitting(true);
      const result = await submitStudentTransfer(form);
      Alert.alert("تم إرسال طلب النقل", result.message, [{ text: "حسنًا", onPress: () => router.replace("/(tabs)" as never) }]);
    } catch (submissionError) {
      Alert.alert("تعذر الإرسال", submissionError instanceof Error ? submissionError.message : "حدث خطأ غير متوقع.");
    } finally { setSubmitting(false); }
  };

  return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
    <SchoolHeader title={content.transferHeaderTitle} subtitle={content.transferHeaderSubtitle} action={<BackButton />} />
    <View style={styles.hero}><View style={styles.heroIcon}><MaterialIcons name="swap-horiz" size={33} color={schoolColors.gold} /></View><Text style={styles.heroTitle}>{content.transferHeroTitle}</Text><Text style={styles.heroText}>{content.transferHeroBody}</Text></View>
    <SectionCard style={styles.officialMessage}><Text style={styles.officialGreeting}>أعزاءنا أولياء الأمور الكرام..</Text><Text style={styles.officialText}>{content.transferOfficialMessage.replace("أعزاءنا أولياء الأمور الكرام..\n\n", "")}</Text></SectionCard>
    <SectionCard style={styles.notice}><MaterialIcons name="info-outline" size={20} color={schoolColors.gold} /><Text style={styles.noticeText}>{content.transferNotice}</Text></SectionCard>
    <SectionCard style={styles.section}><Text style={styles.sectionTitle}>بيانات التلميذ وولي الأمر</Text><Field label="اسم التلميذ الثلاثي" required value={form.studentName} onChangeText={set("studentName")} placeholder="اكتب اسم التلميذ كاملاً..." /><Field label="رقم هاتف ولي الأمر" required value={form.phone} onChangeText={set("phone")} placeholder="07XXXXXXXXX" keyboardType="phone-pad" /><SchoolSelectField label="الصف الناجح إليه التلميذ" value={form.nextClass} options={CLASS_OPTIONS} onChange={set("nextClass")} placeholder="اختر الصف الدراسي" required /></SectionCard>
    <SectionCard style={styles.section}><Text style={styles.sectionTitle}>تفاصيل النقل</Text><Field label="المدرسة المراد النقل إليها" required value={form.targetSchool} onChangeText={set("targetSchool")} placeholder="اكتب اسم المدرسة بالكامل..." /><Text style={styles.label}>سبب طلب النقل من المدرسة <Text style={styles.required}>*</Text></Text><TextInput multiline value={form.reason} onChangeText={set("reason")} placeholder="يرجى كتابة سبب رغبتكم بنقل وثيقة التلميذ بالتفصيل..." placeholderTextColor="#7D91AA" style={styles.reason} textAlign="right" textAlignVertical="top" /></SectionCard>
    <PrimaryButton label={submitting ? "جاري إرسال الطلب" : content.transferSubmitLabel} icon="send" disabled={submitting} onPress={send} />
  </ScrollView></ScreenContainer>;
}

function Field({ label, value, onChangeText, required = false, keyboardType = "default", placeholder }: { label: string; value: string; onChangeText: (value: string) => void; required?: boolean; keyboardType?: "default" | "phone-pad"; placeholder: string }) { const styles = useSchoolStyles(baseStyles); return <View style={styles.field}><Text style={styles.label}>{label}{required ? <Text style={styles.required}> *</Text> : null}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#7D91AA" keyboardType={keyboardType} style={styles.input} textAlign="right" /></View>; }

const baseStyles = StyleSheet.create({ content: { gap: 14, paddingBottom: 46, paddingTop: 14 }, hero: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 26, borderWidth: 1, gap: 9, padding: 22 }, heroIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 22, height: 58, justifyContent: "center", width: 58 }, heroTitle: { color: schoolColors.white, fontSize: 20, fontWeight: "900" }, heroText: { color: schoolColors.muted, fontSize: 12, lineHeight: 20, textAlign: "center" }, officialMessage: { borderColor: schoolColors.gold, borderWidth: 1, gap: 11 }, officialGreeting: { color: schoolColors.gold, fontSize: 15, fontWeight: "900", textAlign: "right" }, officialText: { color: schoolColors.white, fontSize: 13, lineHeight: 25, textAlign: "right" }, notice: { alignItems: "flex-start", flexDirection: "row", gap: 10 }, noticeText: { color: schoolColors.muted, flex: 1, fontSize: 12, fontWeight: "700", lineHeight: 20, textAlign: "right" }, section: { gap: 14 }, sectionTitle: { color: schoolColors.white, fontSize: 18, fontWeight: "900", textAlign: "right" }, field: { gap: 7 }, label: { color: schoolColors.white, fontSize: 13, fontWeight: "800", textAlign: "left" }, required: { color: schoolColors.red }, input: { backgroundColor: schoolColors.navy, borderColor: schoolColors.border, borderRadius: 14, borderWidth: 1, color: schoolColors.white, fontSize: 14, minHeight: 51, paddingHorizontal: 14 }, reason: { backgroundColor: schoolColors.navy, borderColor: schoolColors.border, borderRadius: 14, borderWidth: 1, color: schoolColors.white, fontSize: 14, minHeight: 125, padding: 14 }, pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] } });
