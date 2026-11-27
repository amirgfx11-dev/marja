# مَرجِع (Marja) — دليل الكرياتيف العربي

دليل حي لأعمال البراندات في السعودية ومصر: تصاميم وإعلانات حقيقية، مقسمة بالسوق × الفئة × نوع المحتوى × المناسبة × مستوى الانتقاء.

## التشغيل
موقع ثابت (static) — افتح `index.html` أو انشر المجلد على أي هوست. على Render: Blueprint من `render.yaml`.

## البيانات
- `data/brands.json` — دليل البراندات (id, السوق, الفئة, هاندلز, ملاحظة الكيوريتر).
- `data/creatives.json` — الأعمال المرصودة: `{id, brand_id, img, type, occasion, tier, date, source_url}`.
  - type: post / story / video / ad · occasion: ramadan / national_day / black_friday / opening / offer / none · tier: curated / all
- `data/collections.json` — المختارات الأسبوعية.
- الصور في `assets/creatives/`.

## نموذج الانتقاء
كل عمل يدخل بالميتاداتا كاملة عشان نسخة التنبيهات (v1.5): متابعة براند + ملخص أسبوعي.

## الحد المجاني
٣ ملفات براند في اليوم (localStorage)، وبعدها نافذة برو (placeholder للأسعار).
