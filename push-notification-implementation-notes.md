# ملاحظات تنفيذ الإشعارات الجماعية

- تستخدم أجهزة التطبيق رمز Expo Push Token، ويُرسل البث من الخادم إلى `https://exp.host/--/api/v2/push/send` عبر طلب POST.
- لا يزيد حجم دفعة الإرسال الواحدة عن 100 رسالة، ويجب التعامل مع أخطاء التذاكر الناتجة عن الخدمة.
- يمكن تمرير رابط صورة عبر حقل `richContent.image` في رسالة Expo، مع `data.url` لمسار الانتقال داخل التطبيق.
- الصوت المخصص يحتاج ملف WAV مضمنًا في إعدادات `expo-notifications` وقناة Android تستخدم اسم الملف نفسه؛ يلزم بناء تطبيق جديد كي يظهر الصوت في نسخة الهاتف.
- مصدر: [Expo — Send notifications with the Expo Push Service](https://docs.expo.dev/push-notifications/sending-notifications/) (20 أغسطس 2026).
- مصدر: [Expo Notifications SDK — custom sounds and channels](https://docs.expo.dev/versions/latest/sdk/notifications/).
