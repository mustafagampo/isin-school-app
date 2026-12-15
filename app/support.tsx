import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { MaterialIcons } from "@/components/app-icon";
import { useState } from "react";
import { useRouter } from "expo-router";
import { BackButton, PrimaryButton, SchoolHeader, schoolColors, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { INITIAL_SUPPORT_FORM, SupportForm, validateSupport } from "@/lib/support";
import { trpc } from "@/lib/trpc";
import { useSchoolStyles } from "@/lib/school-theme";

export default function SupportScreen() {
  const router = useRouter();
  const [form, setForm] = useState<SupportForm>(INITIAL_SUPPORT_FORM);
  const sendSupport = trpc.school.sendSupport.useMutation();
  const styles = useSchoolStyles(baseStyles);
  const set = (field: keyof SupportForm) => (value: string) => setForm((current) => ({ ...current, [field]: value }));
  const send = async () => {
    const error = validateSupport(form);
    if (error) { Alert.alert("تحقق من البيانات", error); return; }
    try {
      const result = await sendSupport.mutateAsync(form);
      setForm(INITIAL_SUPPORT_FORM);
      Alert.alert("تم إرسال رسالتك", result.message, [{ text: "حسنًا", onPress: () => router.back() }]);
    } catch (submissionError) { Alert.alert("تعذر الإرسال", submissionError instanceof Error ? submissionError.message : "تعذر إرسال رسالة الدعم الآن."); }
  };

  return <ScreenContainer className="px-4"><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}><SchoolHeader title="الدعم الفني" subtitle="نحن هنا لمساعدتك" action={<BackButton />} /><View style={styles.hero}><View style={styles.heroIcon}><MaterialIcons name="support-agent" size={34} color={schoolColors.gold} /></View><Text style={styles.heroTitle}>أرسل طلبك مباشرة</Text><Text style={styles.heroText}>اشرح المشكلة أو الاستفسار بوضوح، وسيتابع فريق المدرسة رسالتك عبر بيانات التواصل التي تضعها.</Text></View><SectionCard style={styles.card}><Field label="موضوع الرسالة" required value={form.subject} onChangeText={set("subject")} placeholder="مثال: استفسار عن القبول" /><Field label="البريد الإلكتروني" value={form.email} onChangeText={set("email")} placeholder="name@example.com — اختياري" keyboardType="email-address" /><Field label="رقم الهاتف الحالي" required value={form.phone} onChangeText={set("phone")} placeholder="07xxxxxxxxx" keyboardType="phone-pad" /><Field label="نص الرسالة أو الشكوى" required value={form.message} onChangeText={set("message")} placeholder="اكتب تفاصيل رسالتك هنا بكل وضوح..." multiline /><PrimaryButton label={sendSupport.isPending ? "جاري إرسال الرسالة" : "إرسال الرسالة إلى الدعم الفني"} icon="send" disabled={sendSupport.isPending} onPress={send} /></SectionCard><View style={styles.note}><MaterialIcons name="lock-outline" size={19} color={schoolColors.gold} /><Text style={styles.noteText}>تُستخدم بياناتك لإيصال الرسالة إلى قناة الدعم الرسمية للمدرسة فقط.</Text></View></ScrollView></ScreenContainer>;
}

function Field({ label, required = false, multiline = false, keyboardType = "default", ...props }: { label: string; required?: boolean; multiline?: boolean; value: string; onChangeText: (text: string) => void; placeholder: string; keyboardType?: "default" | "email-address" | "phone-pad" }) { const styles = useSchoolStyles(baseStyles); return <View style={styles.field}><Text style={styles.label}>{label}{required ? <Text style={styles.required}> *</Text> : null}</Text><TextInput {...props} multiline={multiline} keyboardType={keyboardType} placeholderTextColor="#9FB3C8" style={[styles.input, multiline && styles.textarea]} textAlign="right" textAlignVertical={multiline ? "top" : "center"} /></View>; }

const baseStyles = StyleSheet.create({ content: { gap: 14, paddingBottom: 122, paddingTop: 14 }, hero: { alignItems: "center", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 24, borderWidth: 1, gap: 10, padding: 23 }, heroIcon: { alignItems: "center", backgroundColor: schoolColors.paleBlue, borderRadius: 24, height: 58, justifyContent: "center", width: 58 }, heroTitle: { color: schoolColors.white, fontSize: 20, fontWeight: "900" }, heroText: { color: schoolColors.muted, fontSize: 12, lineHeight: 20, textAlign: "center" }, card: { gap: 15 }, field: { gap: 7 }, label: { color: schoolColors.ink, fontSize: 13, fontWeight: "800", textAlign: "left" }, required: { color: schoolColors.red }, input: { backgroundColor: "#F8FAFD", borderColor: schoolColors.border, borderRadius: 16, borderWidth: 1.2, color: schoolColors.ink, fontSize: 15, minHeight: 54, paddingHorizontal: 16 }, textarea: { minHeight: 128, paddingTop: 14 }, note: { alignItems: "center", backgroundColor: schoolColors.paleGold, borderRadius: 16, flexDirection: "row", gap: 8, padding: 13 }, noteText: { color: "#765812", flex: 1, fontSize: 12, lineHeight: 19, textAlign: "left" } });
