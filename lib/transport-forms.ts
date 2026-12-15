import { parseSubmissionResponse } from "./submission-response";

export type PickedFormImage = {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
};

export type DriverRegistrationForm = {
  driverName: string;
  phone: string;
  carType: string;
  address: string;
  registrationStatus: string;
  commitment: string;
};

export type BusStudent = {
  id: string;
  name: string;
  className: string;
  photo: PickedFormImage | null;
};

export type BusSubscriptionForm = {
  parentPhone: string;
  alternatePhone: string;
  areaName: string;
  fullAddress: string;
  students: BusStudent[];
};

export type JobApplicationForm = {
  fullName: string;
  birthDate: string;
  phone: string;
  maritalStatus: string;
  specialization: string;
  address: string;
  experience: string;
};

const SITE_URL = "https://isinschools.org";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function isPhone(value: string) {
  return /^0?7\d{9,10}$/.test(value.replace(/[\s-]/g, ""));
}

function validateImage(image: PickedFormImage | null, label: string) {
  if (!image) return `يرجى إضافة ${label}.`;
  if (image.fileSize && image.fileSize > MAX_IMAGE_SIZE) return `يجب ألا يتجاوز حجم ${label} 5 ميغابايت.`;
  return null;
}

export function validateDriverRegistration(form: DriverRegistrationForm, nationalId: PickedFormImage | null, carRegistration: PickedFormImage | null) {
  if (!form.driverName.trim() || !form.phone.trim() || !form.carType.trim() || !form.address.trim()) return "يرجى إكمال بيانات السائق الأساسية.";
  if (!isPhone(form.phone)) return "يرجى إدخال رقم هاتف عراقي صحيح.";
  if (!form.registrationStatus || !form.commitment) return "يرجى اختيار حالة سنوية السيارة والالتزام بالعام الدراسي.";
  return validateImage(nationalId, "صورة الهوية الوطنية") ?? validateImage(carRegistration, "صورة سنوية السيارة");
}

export function validateBusSubscription(form: BusSubscriptionForm) {
  if (!isPhone(form.parentPhone)) return "يرجى إدخال رقم هاتف ولي الأمر بصورة صحيحة.";
  if (form.alternatePhone.trim() && !isPhone(form.alternatePhone)) return "يرجى التحقق من رقم الهاتف البديل.";
  if (!form.areaName.trim() || !form.fullAddress.trim()) return "يرجى إكمال المنطقة والعنوان بالتفصيل.";
  if (!form.students.length) return "يرجى إضافة تلميذ واحد على الأقل.";
  for (const [index, student] of form.students.entries()) {
    if (!student.name.trim() || !student.className) return `يرجى إكمال بيانات التلميذ رقم ${index + 1}.`;
    const imageError = validateImage(student.photo, `صورة وجه التلميذ رقم ${index + 1}`);
    if (imageError) return imageError;
  }
  return null;
}

export function validateJobApplication(form: JobApplicationForm, photo: PickedFormImage | null) {
  if (!form.fullName.trim() || !form.birthDate.trim() || !form.phone.trim() || !form.maritalStatus || !form.specialization || !form.address.trim()) return "يرجى إكمال الحقول المطلوبة في استمارة التوظيف.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.birthDate.trim())) return "يرجى كتابة المواليد بصيغة سنة-شهر-يوم، مثال: 1995-08-20.";
  if (!isPhone(form.phone)) return "يرجى إدخال رقم هاتف عراقي صحيح.";
  if (photo?.fileSize && photo.fileSize > MAX_IMAGE_SIZE) return "يجب ألا يتجاوز حجم الصورة الشخصية 5 ميغابايت.";
  return null;
}

async function appendImage(body: FormData, key: string, image: PickedFormImage, fallbackName: string) {
  const response = await fetch(image.uri);
  const blob = await response.blob();
  const extension = image.mimeType === "image/png" ? "png" : "jpg";
  body.append(key, blob, image.fileName || `${fallbackName}.${extension}`);
}

async function submitForm(url: string, body: FormData) {
  const response = await fetch(url, { method: "POST", body });
  return parseSubmissionResponse(response, "تم إرسال الطلب بنجاح.");
}

export async function submitDriverRegistration(form: DriverRegistrationForm, nationalId: PickedFormImage, carRegistration: PickedFormImage) {
  const body = new FormData();
  body.append("driver_name", form.driverName.trim());
  body.append("phone", form.phone.trim());
  body.append("car_type", form.carType.trim());
  body.append("address", form.address.trim());
  body.append("registration_status", form.registrationStatus);
  body.append("commitment", form.commitment);
  await appendImage(body, "national_id_photo", nationalId, "national-id");
  await appendImage(body, "car_reg_photo", carRegistration, "car-registration");
  return submitForm(`${SITE_URL}/bus_driver_registration.php`, body);
}

export async function submitBusSubscription(form: BusSubscriptionForm) {
  const body = new FormData();
  for (const [index, student] of form.students.entries()) {
    body.append("student_name[]", student.name.trim());
    body.append("student_class[]", student.className);
    await appendImage(body, "student_photo[]", student.photo!, `student-${index + 1}`);
  }
  body.append("parent_phone1", form.parentPhone.trim());
  body.append("parent_phone2", form.alternatePhone.trim());
  body.append("area_name", form.areaName.trim());
  body.append("full_address", form.fullAddress.trim());
  return submitForm(`${SITE_URL}/bus_subscription.php`, body);
}

export async function submitJobApplication(form: JobApplicationForm, photo: PickedFormImage | null) {
  const body = new FormData();
  body.append("full_name", form.fullName.trim());
  body.append("birth_date", form.birthDate.trim());
  body.append("phone", form.phone.trim());
  body.append("marital_status", form.maritalStatus);
  body.append("specialization", form.specialization);
  body.append("address", form.address.trim());
  body.append("experience", form.experience.trim());
  if (photo) await appendImage(body, "personal_photo", photo, "personal-photo");
  return submitForm(`${SITE_URL}/job_application.php`, body);
}
