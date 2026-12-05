# أسرع طريقة للنشر والعرض — Smart Energy Platform

> **الهدف:** إنك تكون جاهز للعرض في أقل من 30 دقيقة، بثلاث مسارات مرتّبة من الأسهل للأصعب.
> **القاعدة:** اعرض من نسخة **Production build** مش من `npm run dev`، عشان الشكل والسرعة يكونوا حقيقيين.

---

## 0) قبل أي حاجة: تحقق سريع (٣ دقائق)

```bash
cd presentation
npm ci
npm run lint && npm run typecheck && npm test      # لازم 44/44 تنجح
npm run build                                      # لازم 24 route تتبني
```

لو الخطوات دي نجحت، إنت جاهز. أي فشل هنا هيفشل وقت العرض، فمتحاولش تتجاوزه.

---

## المسار A — عرض محلي (الأسرع والأأمن) ⭐ الموصى به

مفيش إنترنت، مفيش سيرفر، مفيش مفاجآت. كل الصفحات (بما فيها `/platform`) بتشتغل بـ **deterministic simulation** وبيانات الـDW الموثّقة، فمش محتاجة backend شغّال.

```bash
cd presentation
npm ci
npm run build
npm run start -- --port 3000
```

افتح: **http://localhost:3000**

نصيحة للعرض:
- خلي المتصفح **Fullscreen** (F11) وبـ Zoom 100%.
- افتح الصفحات اللي هتستخدمها في تابات قبل العرض، عشان التنقل يبقى سريع.
- جرّب `Present the project` مرة واحدة قبل العرض (زر أسفل يمين الشاشة).

---

## المسار B — لينك يبعته للدكتور (Vercel، ٥ دقائق)

الـ Next.js app **static بالكامل** (24 route مبنية مسبقًا)، فالنشر على Vercel مباشر:

```bash
# مرة واحدة
npm i -g vercel

cd presentation
vercel --prod
```

أو من GitHub: Vercel → *Add New Project* → اختار الريبو → **Root Directory = `presentation`** → Framework = Next.js → Deploy.

بعد النشر:
- `https://<project>.vercel.app/` الصفحة الرئيسية.
- `https://< project>.vercel.app/data-warehouse` عرض الـDW.
- `https://<project>.vercel.app/software-engineering` عرض ASE.

**ملاحظات مهمة:**
- ده ينشر **العرض** فقط. الـAPI الحقيقي (Spring Boot) مش منشور، و`/platform` هيشتغل بالـ simulation وبيقول ده بصراحة في الواجهة.
- متكتبش في الـREADME أو العرض إن "النظام منشور ومتصل بمستشعرات" — ده غير صحيح وممكن يتسأل فيه.

---

## المسار C — النظام الكامل (API + PostgreSQL) على سيرفر واحد

لو الدكتور عايز يشوف `PostgreSQL` حقيقي وAPI حقيقي أثناء العرض:

### C1. محليًا بـ Docker

```bash
cp .env.example .env        # لو الملف مش موجود، استخدم المتغيرات اللي تحت
```

`.env` (الحد الأدنى):

```dotenv
DB_NAME=smart_energy_platform
DB_PORT=5432
POSTGRES_SUPERUSER=postgres
POSTGRES_SUPERUSER_PASSWORD=change-me-now
DB_OP_USER=op_app_user
DB_OP_PASSWORD=change-me-now
DB_ETL_USER=etl_user
DB_ETL_PASSWORD=change-me-now
DB_BI_USER=bi_readonly_user
DB_BI_PASSWORD=change-me-now
APP_PORT=8080
```

```bash
docker compose -f infrastructure/docker-compose.yml --profile full up -d --build
docker compose -f infrastructure/docker-compose.yml ps
curl -s http://localhost:8080/actuator/health
```

ثم شغّل العرض:

```bash
cd presentation && npm ci && npm run build && npm run start -- --port 3000
```

### C2. على Render (Blueprint جاهز)

الملف `render.yaml` في جذر الريبو فيه:
- خدمة `smart-energy-api` (Docker + health check).
- قاعدة `smart-energy-postgres` بنسخة PostgreSQL 16.

الخطوات: Render → *New* → *Blueprint* → اختار الريبو →املأ `APP_ADMIN_PASSWORD` و`APP_SITE_USER_PASSWORD` → Deploy.
الـ frontend ينشر على Vercel (المسار B) مع `NEXT_PUBLIC_API_BASE_URL` لو حبيت توصله بالـ API.

---

## تحميل بيانات الـ Data Warehouse (لو هتعرض الداتابيز)

القاعدة الفارغة مش كفاية؛ الـ `dw.*` بيتعبأ بالـ ETL:

```bash
export POSTGRES_DSN="host=127.0.0.1 port=5432 dbname=smart_energy_platform user=postgres password=change-me-now"

# 1) الـ migrations (Flyway بتاعة الباك إند أو الهيلبر ده للبيئة المحلية)
python tests/smoke/apply_postgres_migrations.py

# 2) نفس الـ batch مرتين = إثبات الـ idempotency
python data-platform/etl/pipeline.py \
  --csv data-platform/datasets/generated/synthetic_energy_readings_10k.csv \
  --batch-id DW-LOCAL-10K-20261203-A
python data-platform/etl/pipeline.py \
  --csv data-platform/datasets/generated/synthetic_energy_readings_10k.csv \
  --batch-id DW-LOCAL-10K-20261203-A

# 3) التحقق
python tests/smoke/dw_postgres_smoke.py
python data-platform/analytics/powerbi_acceptance_smoke.py
```

النتيجة المتوقعة: `10,605` صف مصدر = `10,560` fact + `45` quarantine، و`CountDiff = 0`، `KwhDiff = 0.0000`.

> لو الـ CSV مش موجود: `python data-platform/etl/generate_synthetic_dataset.py` (راجع `docs/development/COMMANDS_REFERENCE.md`).

---

## Power BI (Task 7) — مفيش نشر

- المشروع موجود كـ **PBIP** في `data-platform/analytics/powerbi/SmartEnergy.pbip`.
- على ويندوز: افتح الملف بـ Power BI Desktop → *Refresh* → هيطلب `PgServer` / `PgDatabase` / `DwBatchId`.
- **متبوّرش** إن Desktop اتعمل عليه refresh أو إنه اتنشر على Service؛ الحالة الحالية: مصدر مُعدّ + تحقق آلي فقط.

---

## قائمة تحقق قبل العرض (٦٠ ثانية)

- [ ] `npm run build` نجح على نفس الجهاز اللي هتعرض منه.
- [ ] `npm run start -- --port 3000` شغّال وفتحت كل صفحة مرة.
- [ ] زر `Present the project` بيفتح الـ deck ويقفل بـ Escape.
- [ ] صفحة `/data-warehouse/etl` فيها زرار `Run first load` و`Replay same batch`.
- [ ] `psql` متاح (لو هتعرض الداتابيز) والقاعدة فيها `dw.fact_energy_consumption`.
- [ ] مفيش تاب مفتوح فيه بيانات حساسة، والـ notifications مقفولة.
