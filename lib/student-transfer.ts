import { parseSubmissionResponse } from "./submission-response";

export type StudentTransferForm = {
  studentName: string;
  phone: string;
  nextClass: string;
  targetSchool: string;
  reason: string;
};

const SITE_URL = "https://isinschools.org";

function isPhone(value: string) {
  return /^0?7\d{9,10}$/.test(value.replace(/[\s-]/g, ""));
}

export function validateStudentTransfer(form: StudentTransferForm) {
  if (!form.studentName.trim() || !form.phone.trim() || !form.nextClass || !form.targetSchool.trim() || !form.reason.trim()) return "يرجى إكمال جميع بيانات طلب النقل.";
  if (!isPhone(form.phone)) return "يرجى إدخال رقم هاتف ولي أمر عراقي صحيح.";
  if (form.reason.trim().length < 10) return "يرجى كتابة سبب طلب النقل بصورة أوضح.";
  return null;
}

export async function submitStudentTransfer(form: StudentTransferForm) {
  const body = new FormData();
  body.append("student_name", form.studentName.trim());
  body.append("phone", form.phone.trim());
  body.append("next_class", form.nextClass);
  body.append("target_school", form.targetSchool.trim());
  body.append("reason", form.reason.trim());
  const response = await fetch(`${SITE_URL}/transfers.php`, { method: "POST", body });
  return parseSubmissionResponse(response, "تم إرسال طلب النقل إلى الإدارة.");
}
