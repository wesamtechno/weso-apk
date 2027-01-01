# ويسو — البرامج والألعاب

كتالوج عربي (RTL) لكل برامج وألعاب ويسو: تصنيفات، بحث، ترتيب بالأحدث، وضع نهاري وليلي، وكارت لكل عنصر فيه الوصف والنسخة والتاريخ وزرار التحميل.

الموقع الحالي: <https://weso-apk.surge.sh> — والنسخة دي هي نفسها اللي بتتنشر على GitHub Pages.

## إضافة عنصر جديد

كل البيانات في ملف واحد: `data.json`. ضيف كائن جديد في `items`:

```json
{
  "id": "my-app",
  "name": "اسم البرنامج",
  "nameEn": "My App",
  "category": "tools",
  "platform": "أندرويد",
  "description": "سطرين بالعربي المصري: إيه هو ولمين.",
  "version": "1.0",
  "updated": "2027-01-01",
  "size": "12 ميجا",
  "status": "published",
  "apk": "https://example.com/my-app-1.0.apk",
  "site": "",
  "note": ""
}
```

- `category`: `games` | `kids` | `tools` | `sites`
- `status`: `published` (منشور) | `dev` (تحت التطوير) | `planned` (قريب)
- `apk` فاضي = الزرار بيظهر «قريب» بدل ما يدّي لينك مش موجود.
- `updated` يقبل `YYYY-MM-DD` أو `YYYY-MM`.

## الملفات

| ملف | إيه هو |
| --- | --- |
| `index.html` | الصفحة |
| `assets/styles.css` | التصميم (نهاري/ليلي، موبايل-فيرست) |
| `assets/app.js` | القراءة من data.json، البحث، الترتيب، الفلترة |
| `data.json` | الكتالوج كله |
| `assets/salat-icon.png`, `assets/weso-mark.png` | أيقونات |
| `download/` | ملفات APK اللي بتتوزع من الموقع |

## تطبيق أندرويد

`Weso Store` بيقرأ نفس `data.json` من `https://weso-apk.surge.sh/data.json`، فالعناصر الجديدة بتظهر في التطبيق من غير بناء نسخة جديدة.
