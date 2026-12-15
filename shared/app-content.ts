export const DEFAULT_APP_CONTENT = {
  homeGreetingTitle: "أهلاً بكم",
  homeSubtitle: "منصة إيسن الإبتدائية التعليمية",
  homeHeroTitle: "كل ما يهم رحلة\nطفلك التعليمية.",
  homeHeroBody: "الأخبار، التسجيل الإلكتروني، وخدمات النقل الرسمية في مكان واحد.",
  homeRegisterAction: "ابدأ التسجيل الإلكتروني",
  homeServicesTitle: "خدمات المدرسة",
  homeServicesCaption: "خدمات تعليمية ونقل رسمية",
  homeNewsCardLabel: "آخر الأخبار",
  homeNewsCardEnabled: "true",
  transferCardLabel: "طلب نقل تلميذ",
  transferCardEnabled: "true",
  homeRegistrationCardLabel: "التسجيل الإلكتروني",
  homeRegistrationCardEnabled: "true",
  homeDriverCardLabel: "تسجيل سائق جديد",
  homeDriverCardEnabled: "true",
  homeTransportCardLabel: "استمارة خطوط النقل",
  homeTransportCardEnabled: "true",
  homeJobsCardLabel: "طلبات التوظيف",
  homeJobsCardEnabled: "true",
  electronicFormsLabel: "الاستمارات الإلكترونية",
  electronicFormsButtons: JSON.stringify([
    { id: "registration", label: "التسجيل الإلكتروني", url: "/register" },
    { id: "driver", label: "تسجيل سائق جديد", url: "/driver-registration" },
    { id: "transport", label: "استمارة خطوط النقل", url: "/bus-subscription" },
    { id: "transfer", label: "طلب نقل تلميذ", url: "/student-transfer" },
    { id: "jobs", label: "طلبات التوظيف", url: "/jobs" },
  ]),
  serviceClosedMessage: "الخدمة متوقفة حاليًا، يرجى التواصل مع إدارة المدرسة.",
  homeAnnouncementsTitle: "أحدث الإعلانات",
  homeAnnouncementsAction: "عرض الكل",
  socialInteractionsEnabled: "true",
  tabHomeLabel: "الرئيسية",
  tabNewsLabel: "الأخبار",
  tabGalleryLabel: "المعرض",
  tabMoreLabel: "المزيد",
  newsHeaderTitle: "الأخبار",
  newsHeaderSubtitle: "آخر إعلانات وأنشطة المدرسة",
  newsIntroText: "تابع كل جديد من مدرسة إيسن في مكان واحد.",
  newsReadAction: "قراءة الخبر",
  galleryHeaderTitle: "المعرض",
  galleryHeaderSubtitle: "لحظات من أنشطة مجتمع إيسن",
  galleryIntroTitle: "ذكريات تستحق المشاهدة",
  galleryIntroBody: "اختاروا ألبومًا لمشاهدة صور الفعاليات والأنشطة.",
  moreHeaderTitle: "المزيد",
  moreHeaderSubtitle: "الخدمات والإعدادات",
  moreSettingsLabel: "Admin",
  moreFooterCredit: "صمم بواسطة سومر تك",
  settingsHeaderTitle: "تفاعل التطبيق",
  settingsHeaderSubtitle: "صوت النقر والاهتزاز",
  controlHeaderTitle: "لوحة الإعدادات",
  controlHeaderSubtitle: "النصوص والبنرات لجميع المستخدمين",
  registrationHeaderTitle: "التسجيل الإلكتروني",
  registrationHeaderSubtitle: "طلب التسجيل المدرسي",
  driverHeaderTitle: "تسجيل سائق جديد",
  driverHeaderSubtitle: "انضم إلى أسطول النقل المدرسي",
  transportHeaderTitle: "استمارة خطوط النقل",
  transportHeaderSubtitle: "اشتراك التلاميذ في النقل المدرسي",
  jobsHeaderTitle: "طلبات التوظيف",
  jobsHeaderSubtitle: "انضم إلى كادر مدرسة إيسن",
  jobsStatus: "open",
  jobsClosedMessage: "أوقفت الإدارة استقبال طلبات التوظيف مؤقتًا. يرجى متابعة أخبار المدرسة وإشعارات التطبيق لمعرفة موعد فتح باب التقديم.",
  jobsSubmitLabel: "إرسال طلب التقديم للإدارة",
  updateEnabled: "true",
  latestAppVersion: "1.0.0",
  minimumAppVersion: "1.0.0",
  updateTitle: "يتوفر تحديث جديد للتطبيق",
  updateMessage: "للاستمرار في استخدام خدمات مدرسة إيسن، يرجى تحديث التطبيق إلى الإصدار الأحدث.",
  updateReleaseNotes: "تحسينات عامة وإصلاحات في الأداء.",
  googlePlayUpdateUrl: "",
  directDownloadUpdateUrl: "",
  contactHeaderTitle: "تواصلوا معنا",
  contactHeaderSubtitle: "نحن قريبون دائمًا",
  supportHeaderTitle: "الدعم الفني",
  supportHeaderSubtitle: "نحن هنا للمساعدة",
  adminHeaderTitle: "بوابة الإدارة",
  adminHeaderSubtitle: "دخول آمن للكادر المخوّل",
  notificationsHeaderTitle: "الإشعارات",
  notificationsHeaderSubtitle: "إعدادات الهاتف",
  banner1ImageUrl: "https://isinschools.org/images/logo.png",
  banner1Title: "منصة إيسن الابتدائية",
  banner1Subtitle: "كل الخدمات التعليمية في تطبيق واحد.",
  banner1Route: "/register",
  banner2ImageUrl: "https://isinschools.org/images/logo.png",
  banner2Title: "خدمات النقل الرسمية",
  banner2Subtitle: "تسجيل السائقين وخطوط النقل وطلبات التحويل.",
  banner2Route: "/student-transfer",
  banner3ImageUrl: "https://isinschools.org/images/logo.png",
  banner3Title: "أخبار وأنشطة المدرسة",
  banner3Subtitle: "تابع أحدث الإعلانات والفعاليات أولاً بأول.",
  banner3Route: "/(tabs)/news",
  transferHeaderTitle: "طلب نقل تلميذ",
  transferHeaderSubtitle: "إلى مدرسة أخرى",
  transferHeroTitle: "استمارة التلاميذ المنقولين",
  transferHeroBody: "نقدر ظروف العوائل الكريمة، وسيُراجع فريق الإدارة طلبكم لتجهيز الملف الإداري للتلميذ.",
  transferOfficialMessage: "أعزاءنا أولياء الأمور الكرام..\n\nرغم أمنيتنا بأن يبقى أبناؤنا الأعزاء بيننا، إلا أننا نحترم كل الظروف والأسباب التي تدفع بعض العوائل الكريمة للانتقال إلى مدارس أخرى، فلكل عائلة ظروفها وتقديراتها التي نقدرها بكل محبة واحترام.\n\nنشكر لكم ثقتكم الغالية، ونعتز بكل لحظة قضاها أبناؤنا الأعزاء في مؤسستنا، ونسأل الله أن يوفقهم ويكتب لهم النجاح والتفوق أينما كانوا.\n\nستبقى أبوابنا وقلوبنا مفتوحة لكم دائماً، وسيبقى أبناؤنا جزءاً عزيزاً من أسرتنا التربوية.\n\nمع خالص المحبة والتقدير ودمتم بخير.",
  transferNotice: "يرجى إدخال البيانات بدقة. سيُستخدم الطلب لإتمام إجراءات نقل وثيقة التلميذ.",
  transferSubmitLabel: "إرسال طلب النقل للإدارة",
} as const;

export type EditableAppContent = { [Key in keyof typeof DEFAULT_APP_CONTENT]: string };

export type ElectronicFormButton = { id: string; label: string; url: string };

export function parseElectronicFormButtons(value: string): ElectronicFormButton[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is ElectronicFormButton => {
      if (!item || typeof item !== "object") return false;
      const candidate = item as Partial<ElectronicFormButton>;
      return typeof candidate.id === "string" && Boolean(candidate.id.trim()) && typeof candidate.label === "string" && Boolean(candidate.label.trim()) && typeof candidate.url === "string" && /^\/|^https:\/\//i.test(candidate.url.trim());
    }).map((item) => ({ id: item.id.trim(), label: item.label.trim(), url: item.url.trim() }));
  } catch {
    return [];
  }
}

export const SERVICE_CARD_KEYS = [
  "homeNewsCardEnabled",
  "transferCardEnabled",
  "homeRegistrationCardEnabled",
  "homeDriverCardEnabled",
  "homeTransportCardEnabled",
  "homeJobsCardEnabled",
] as const;

export function isServiceCardEnabled(value: string) {
  return value !== "false";
}
