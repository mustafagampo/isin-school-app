# مصدر تطبيق مدرسة إيسن

هذه نسخة المصدر من آخر checkpoint محفوظ على فرع `main`.

## التشغيل

1. ثبّت Node.js وpnpm.
2. نفّذ `pnpm install`.
3. شغّل فحص TypeScript عبر `pnpm check`.
4. شغّل الاختبارات عبر `pnpm test`.
5. للمعاينة الويب شغّل `pnpm dev` أو `pnpm dev:metro` و`pnpm dev:server`.
6. لبناء نسخة الويب الإنتاجية شغّل `pnpm build`.
7. لبناء Android محليًا بعد إعداد Android Studio نفّذ `pnpm android`.

## ملاحظات

- مجلدات `node_modules` و`dist` و`web-dist` غير مرفقة؛ يتم توليدها بعد تثبيت الاعتماديات والبناء.
- ملفات البيئة والمفاتيح السرية غير مرفقة لأسباب أمنية. أعد إعداد متغيرات البيئة في جهازك قبل تشغيل الخادم أو OAuth.
- المشروع يستخدم Expo SDK 54 وExpo Router وReact Native Web، مع خادم Express وtRPC وقاعدة بيانات Drizzle/MySQL.
