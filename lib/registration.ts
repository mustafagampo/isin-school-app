import * as Print from "expo-print";
import type { PickedStudentPhoto, RegistrationForm } from "./registration-validation";
import { parseSubmissionResponse } from "./submission-response";

export { validateRegistration } from "./registration-validation";
export type { PickedStudentPhoto, RegistrationForm } from "./registration-validation";

const SCHOOL_ENDPOINT = "https://isinschools.org";

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function row(label: string, value: string) {
  return `<div class="row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value || "—")}</strong></div>`;
}

function buildContractHtml(form: RegistrationForm, photo: PickedStudentPhoto) {
  const photoSrc = photo.base64 ? `data:${photo.mimeType || "image/jpeg"};base64,${photo.base64}` : "";
  return `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"/><style>
    @page { size: A4; margin: 20px; }
    body { font-family: Arial, sans-serif; color: #102A43; direction: rtl; }
    .header { border-bottom: 4px solid #D4AF37; padding-bottom: 14px; display: flex; gap: 18px; align-items: center; }
    .mark { width: 64px; height: 64px; border: 3px solid #1E5BB8; border-radius: 8px; display:flex; align-items:center; justify-content:center; color:#1E5BB8; font-weight:bold; }
    h1 { font-size: 22px; margin: 0; color: #1E5BB8; } h2 { font-size: 14px; color: #64748B; margin: 6px 0 0; }
    .photo { width: 100px; height: 125px; object-fit: cover; border: 2px solid #D4AF37; margin-right: auto; }
    .section { margin-top: 22px; border: 1px solid #D9E2EC; border-radius: 8px; overflow: hidden; } .section h3 { margin: 0; padding: 10px 14px; background:#EAF0FB; color:#1E5BB8; font-size:15px; }
    .grid { padding: 12px; display:grid; grid-template-columns:1fr 1fr; gap: 8px 16px; } .row { border-bottom:1px solid #EDF2F7; padding:7px 0; font-size:12px; } .row span { color:#627D98; display:block; margin-bottom:3px; } .row strong { font-size:13px; }
    .wide { grid-column: 1 / -1; } .note { margin-top:22px; color:#627D98; font-size:11px; line-height:1.7; }
  </style></head><body>
    <section class="header"><div class="mark">إيسن</div><div><h1>عقد تسجيل تلميذ جديد</h1><h2>مدرسة إيسن الابتدائية الأهلية</h2></div>${photoSrc ? `<img class="photo" src="${photoSrc}"/>` : ""}</section>
    <section class="section"><h3>بيانات ولي الأمر</h3><div class="grid">
      ${row("اسم ولي الأمر", form.parentName)}${row("رقم الهوية", form.parentNationalId)}${row("المهنة", form.parentJob)}${row("محل العمل", form.parentWork)}${row("هاتف الأب", form.fatherPhone)}${row("هاتف الأم", form.motherPhone)}${row("اسم الأم", form.parentMotherName)}${row("عدد أفراد الأسرة", form.familyCount)}${row("تسلسل التلميذ", form.studentOrder)}${row("يقيم مع", form.livesWith)}${row("صلة ولي الأمر", form.relation)}${row("الحالة الاجتماعية", form.socialStatus)}${row("تحصيل الأب", form.fatherEducation)}${row("تحصيل الأم", form.motherEducation)}<div class="wide">${row("العنوان", form.address)}</div>
    </div></section>
    <section class="section"><h3>بيانات التلميذ</h3><div class="grid">
      ${row("اسم التلميذ", form.studentName)}${row("الصف المطلوب", form.studentClass)}${row("تاريخ الميلاد", form.birthDate)}${row("مكان الميلاد", form.birthPlace)}${row("رقم هوية التلميذ", form.studentNationalId)}<div class="wide">${row("الحالات المرضية المزمنة", form.medicalStatus)}</div>
    </div></section>
    <p class="note">تم إنشاء هذا العقد إلكترونيًا من تطبيق مدرسة إيسن. تخضع البيانات للمراجعة من الإدارة قبل إتمام التسجيل.</p>
  </body></html>`;
}

export async function submitRegistration(form: RegistrationForm, photo: PickedStudentPhoto) {
  const contract = await Print.printToFileAsync({ html: buildContractHtml(form, photo), base64: false });
  const [photoResponse, pdfResponse] = await Promise.all([fetch(photo.uri), fetch(contract.uri)]);
  const [photoBlob, pdfBlob] = await Promise.all([photoResponse.blob(), pdfResponse.blob()]);
  const fileExtension = photo.mimeType === "image/png" ? "png" : "jpg";
  const body = new FormData();
  body.append("student_photo", photoBlob, photo.fileName || `student-photo.${fileExtension}`);
  body.append("contract_pdf", pdfBlob, "student-registration-contract.pdf");
  body.append("student_name", `${form.studentName.trim()}_${form.studentClass}`);
  body.append("parent_phone", form.fatherPhone.trim());

  const response = await fetch(`${SCHOOL_ENDPOINT}/submit.php`, { method: "POST", body });
  return parseSubmissionResponse(response, "تم استلام طلب التسجيل بنجاح.");
}
