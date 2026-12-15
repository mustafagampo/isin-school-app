# توافق Sketchware مع سورس مدرسة إيسن

- التطبيق الحالي مبني بتقنية Expo وReact Native وTypeScript، وليس مشروع Java أو Kotlin أصليًا.
- الموقع الرسمي لـ Sketchware Pro يصف المنصة بأنها بيئة بناء تطبيقات أندرويد بالكتل، ومصدر المنصة نفسه مكتوب بلغة Java.
- لذلك لا يوجد استيراد مباشر أو تحويل آلي موثوق من مشروع Expo/React Native إلى ملف مشروع Sketchware قابل للتحرير.
- السورس المضغوط الحالي يظل صالحًا للتعديل عبر VS Code/Android Studio، ويمكنه توليد مشروع Android عبر Expo prebuild، لكنه ليس مشروع Sketchware.
- لإنشاء نسخة Sketchware حقيقية يجب إعادة تنفيذ الشاشات والمنطق والنماذج والإشعارات كمشروع أندرويد مستقل داخل Sketchware، مع مراجعة التوافق على جهاز أندرويد فعلي.

المراجع:

- https://sketchware.pro/
- https://github.com/Sketchware-Pro/Sketchware-Pro
