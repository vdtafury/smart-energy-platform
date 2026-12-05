# إزاي تعرض الداتابيز للدكتور — خطوة بخطوة

> الهدف: تثبت إن الشغل **بيانات حقيقية في PostgreSQL 16**، مش صور ولا mock، وإن الـ ETL **idempotent** وكل صف ليه تفسير.

---

## 1) افتح القاعدة

### الطريقة الأسهل: psql

```bash
psql "host=127.0.0.1 port=5432 dbname=smart_energy_platform user=postgres"
# أو على السيرفر:  psql "$DATABASE_URL"
```

### الطريقة الأوضح للعرض: pgAdmin / DBeaver

- Host: `127.0.0.1` · Port: `5432` · Database: `smart_energy_platform` · User: `postgres`.
- افتح **Query Tool** والصق الاستعلامات اللي تحت واحد واحد.

> خلي الخط كبير (Ctrl + في pgAdmin) والمتصفح على شاشة المشروع، والاستعلام ياخد ثانية — الدكتور بيحب يشوف النتيجة بتظهر.

---

## 2) خمس دقائق: خمس استعلامات بتحكي القصة كلها

### (١) الطبقات كلها موجودة — مش جدول واحد

```sql
SELECT 'staging'      AS layer, count(*) FROM dw.stg_energy_readings
UNION ALL SELECT 'facts',        count(*) FROM dw.fact_energy_consumption
UNION ALL SELECT 'quarantine',   count(*) FROM dw.quarantine
UNION ALL SELECT 'reconciliation', count(*) FROM dw.reconciliation_runs;
```

**تقول إيه:** «عندنا طبقة staging مؤقتة، وطبقة facts نهائية، وطبقة quarantine للأخطاء، وطبقة governance للتحقق. مفيش صف بيختفي.»

### (٢) معادلة الاتزان — أهم استعلام في المشروع

```sql
SELECT batch_id,
       source_record_count,
       target_fact_count,
       quarantine_count,
       source_record_count - target_fact_count - quarantine_count AS unaccounted,
       count_diff, kwh_diff, status
FROM dw.reconciliation_runs
ORDER BY checked_at_utc DESC;
```

**تقول إيه:** «`10,605` مصدر = `10,560` fact + `45` quarantine. الفرق `0` وفرق الطاقة `0.0000 kWh`. الحالة `REVIEW_NEEDED` مش لأن الحساب غلط، لكن لأن `45` صف ات quarantined ومحتاجين مراجعة بشرية — النظام مش بيدّعي إنه `MATCHED` وهو فيه رفض.»

### (٣) كل رفض ليه سبب مكتوب

```sql
SELECT rejection_reason_code, count(*)
FROM dw.quarantine
GROUP BY 1 ORDER BY 2 DESC;
```

النتيجة: `DUPLICATE_READING 20` · `NEGATIVE_KWH 12` · `UNKNOWN_ENTITY 8` · `INVALID_TIMESTAMP 5`.

**تقول إيه:** «مفيش صف بيروح في السكوت (zero silent drops). كل صف مرفوض معاه سبب وكود وbatch.»

### (٤) النجوم: fact + الأبعاد

```sql
SELECT s.site_name, s.city,
       count(*)                       AS facts,
       round(sum(f.energy_consumed_kwh), 2) AS kwh,
       round(sum(f.cost_amount_egp), 2)     AS egp
FROM dw.fact_energy_consumption f
JOIN dw.dim_site s ON s.site_key = f.site_key
GROUP BY s.site_name, s.city
ORDER BY kwh DESC;
```

**تقول إيه:** «الـfact عندها مفاتيح للأبعاد (site/equipment/meter/tariff/date/time) — ده الـstar schema. الأرقام دي هي نفسها اللي ظاهرة في صفحة `/data-warehouse/analytics`، ومطابقة لتقرير Power BI.»

الإجماليات المرجعية لهذا الـbatch: **66,107.8070 kWh** و**167,075.4931 EGP**.

### (٥) الـ OLAP بيطلع من نفس الحقائق

```sql
SELECT * FROM dw.vw_site_period_pivot ORDER BY 1, 2;
SELECT * FROM dw.vw_hourly_load_profile ORDER BY 1;
```

**تقول إيه:** «slice / dice / roll-up مش بيعملوا جداول جديدة؛ هم VIEWs فوق نفس الـfact، فالرقم واحد مهما غيّرت زاوية السؤال.»

---

## 3) إثبات الـ idempotency (أقوى لحظة في العرض)

في الـ terminal:

```bash
# سجّل الأرقام قبل
psql "$DATABASE_URL" -c "select count(*) from dw.fact_energy_consumption where batch_id='DW-LOCAL-10K-20261203-A';"

# نفس الـ batch تاني
POSTGRES_DSN="$DATABASE_URL" \
python data-platform/etl/pipeline.py \
  --csv data-platform/datasets/generated/synthetic_energy_readings_10k.csv \
  --batch-id DW-LOCAL-10K-20261203-A

# نفس الرقم؟ يبقى idempotent
psql "$DATABASE_URL" -c "select count(*) from dw.fact_energy_consumption where batch_id='DW-LOCAL-10K-20261203-A';"
```

**تقول إيه:** «شغّلت نفس الـ batch تاني. العدد ما اتضاعفش، والـreconciliation لسه صف واحد بنفس النتيجة. ده اللي بيمنع double counting في التقارير.»

> البديل الأسرع بدون terminal: صفحة `/data-warehouse/etl` فيها زرارين `Run first load` و`Replay same batch` — نفس الفكرة بشكل مرئي، ومكتوب عليها إن الأرقام **illustrative** والـproof الحقيقي هو الاستعلام.

---

## 4) الأسئلة المتوقعة وإجاباتها الجاهزة

| السؤال | الإجابة |
| :--- | :--- |
| «البيانات دي حقيقية؟» | «القياسات المنزلية أرشيف عام (UCI · CC BY 4.0) اتعمل لها replay. الـ10K readings **synthetic** ومكتوب عليها كده. مفيش ادعاء إنها عدّادات متصلة.` |
| «ليه ٤٥ صف مرفوض؟» | «٢٠ تكرار، ١٢ كيلوواط/ساعة سالب، ٨ كيانات غير معروفة، ٥ timestamp غير صالح. كلهم في `dw.quarantine` بسبب واضح.» |
| «إزاي بتمنع التكرار؟» | «Natural key على `source_reading_id` + قيد على (meter, date, time)، والـcleanup محصور في نفس الـbatch.» |
| «ليه الحالة REVIEW_NEEDED؟» | «لأن فيه quarantine ≠ 0. النظام بيفرّق بين "الحساب متوازن" و"البيانات نضيفة".» |
| «فين Power BI؟» | «المشروع PBIP في `data-platform/analytics/powerbi/` بموديل TMDL و١٩ ميزان DAX وصفحتين و٣١ visual، واتحقق آليًا + SQL acceptance. الـDesktop refresh لسه مش منفّذ.» |
| «إيه اللي ناقص؟» | «Desktop render، النشر العام، قياس NFR-001، وموافقة SRS/UAT. مكتوبة صراحة في التقرير.» |

---

## 5) توكنز الأمان (لو اتسألت عن الأدوار)

```sql
SELECT rolname FROM pg_roles WHERE rolname LIKE '%user';
```

المشروع بيفصل: `op_app_user` (تشغيلي) · `etl_user` (تحميل) · `bi_readonly_user` (قراءة BI فقط). ده تصميم صلاحيات، مش مجرد مستخدم واحد لكل حاجة.

---

## 6) خطة بديلة لو الـDB وقعت في العرض

1. افتح `/data-warehouse` — الصفحة فيها **snapshot منفّذ فعليًا** ومكتوب عليها «static executed evidence, not a live dashboard»، وفيها نفس الأرقام.
2. اعرض الشاشة اللي فيها `dw.reconciliation_runs` كنتيجة مسجّلة.
3. قول بصراحة: «القاعدة مش متاحة الآن؛ الأرقام دي ناتجة عن تشغيل حقيقي ومحفوظة، مش مُدخلة يدويًا.»

الصدق هنا أقوى من محاولة إخفاء العطل.
