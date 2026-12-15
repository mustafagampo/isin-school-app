export type RegistrationForm = {
  parentName: string;
  parentJob: string;
  parentWork: string;
  parentNationalId: string;
  parentMotherName: string;
  fatherPhone: string;
  motherPhone: string;
  familyCount: string;
  studentOrder: string;
  livesWith: string;
  relation: string;
  fatherEducation: string;
  motherEducation: string;
  socialStatus: string;
  address: string;
  studentName: string;
  studentClass: string;
  birthDate: string;
  birthPlace: string;
  studentNationalId: string;
  medicalStatus: string;
};

export type PickedStudentPhoto = {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
  base64?: string | null;
  fileSize?: number | null;
};

export function validateRegistration(form: RegistrationForm, photo: PickedStudentPhoto | null) {
  if (!form.parentName.trim() || !form.parentNationalId.trim() || !form.fatherPhone.trim() || !form.address.trim()) return "يرجى إكمال بيانات ولي الأمر الإلزامية.";
  if (!form.studentName.trim() || !form.studentClass || !/^\d{4}-\d{2}-\d{2}$/.test(form.birthDate)) return "يرجى إكمال بيانات التلميذ وتاريخ الميلاد بصيغة صحيحة.";
  if (!photo) return "يرجى اختيار صورة شخصية للتلميذ.";
  if (photo.fileSize && photo.fileSize > 5 * 1024 * 1024) return "يجب ألا يتجاوز حجم الصورة 5 ميغابايت.";
  return null;
}
