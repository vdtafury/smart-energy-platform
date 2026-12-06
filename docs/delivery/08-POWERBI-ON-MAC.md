# Power BI على Mac — خطة التنفيذ

> **English summary.** The Power BI deliverable does not need Windows *permanently* — it needs **one session** to refresh and publish the PBIP. After that the Mac views and even edits the report in a browser at `app.powerbi.com`. Everything else in the project (PostgreSQL, the ETL, the OLAP pack, the 21-route site) already runs on macOS, and the two PBIP gates run there too: `./tools/powerbi-mac-check.sh`. If no Windows machine is reachable at all, use a cloud Windows VM (Azure for Students) or Windows 11 ARM under UTM.

## 0. الخلاصة في أربع سطور

1. **مش محتاج ويندوز للأبد — محتاج جلسة واحدة.** جلسة ٣٠ دقيقة على أي ويندوز (لاب الجامعة، لاب صاحبك، VM) تعمل فيها *refresh* و*publish*، وبعدها الماك بيفتح التقرير في المتصفح ويعدّل فيه.
2. **لو معندكش ويندوز خالص:** ويندوز سحابي بـ Azure for Students (أقل من دولار للجلسة)، أو ويندوز 11 ARM على الماك بـ UTM (مجاني).
3. **اللي مش بيتأثر بالتحويل للماك أصلًا:** قاعدة البيانات، والـETL، والاستعلامات، والسايت (٢١ راوت)، والسكريبت العربي، والفحوصات الآلية — كلهم شغالين على macOS.
4. **اللي بيتأثر بس:** فتح `SmartEnergy.pbip` في Power BI Desktop، والـrefresh، والنشر. تلاتة دول ويندوز فقط.

---

## 1. إيه اللي بيشتغل على الماك وإيه اللي لأ

| الحاجة | على الماك؟ | الأمر |
|---|:---:|---|
| PostgreSQL 16 + الـAPI | ✅ | `docker compose up -d` (بعد تثبيت Docker Desktop) |
| الـETL والتحميل | ✅ | `python3 data-platform/etl/pipeline.py …` |
| استعلامات OLAP | ✅ | `psql "$POSTGRES_DSN" -f data-platform/analytics/olap_queries.sql` |
| السايت (٢١ راوت) والعرض | ✅ | `cd presentation && npm ci && npm run build && npm run start` |
| فحص PBIP البنيوي | ✅ | `./tools/powerbi-mac-check.sh` |
| فحص القبول على PostgreSQL | ✅ | `POSTGRES_DSN=… ./tools/powerbi-mac-check.sh` |
| **فتح PBIP / refresh / publish** | ❌ | **ويندوز فقط** (Desktop) |

الملف `tools/powerbi-mac-check.sh` بيجمع الفحصين في أمر واحد، وبيرفض بنفسه إنه يطبع «العرض جاهز» — بيقول بالحرف إن الأخضر معناه إن المشروع سليم والأرقام بتتكرر، مش إن Desktop فتحه.

---

## 2. الطريق الأول (الأفضل): جلسة ويندوز واحدة **قبل** ما تسيب الجهاز

دي أهم نصيحة في الورقة: **ما تستناش لحد ما يبقى معاك ماك بس.** اعمل الجلسة دي وانت لسه فيه ويندوز قدامك، وبعدها التحويل للماك مالوش أي تكلفة على التقييم.

**الوقت:** ٣٠–٤٠ دقيقة. **التكلفة:** صفر. **المخاطرة:** صفر.

1. **نزّل Power BI Desktop** (آخر إصدار، x64) على ويندوز.
2. **افتح** `data-platform/analytics/powerbi/SmartEnergy.pbip`.
3. لما يطلب الـparameters، حدّد:
   - `PgServer` = عنوان قاعدة البيانات (لو محلي: `localhost`)
   - `PgDatabase` = اسم الداتابيز
   - `DwBatchId` = `DW-LOCAL-10K-20261203-A`
4. **Refresh.** المفروض تشوف: 10,560 fact · 66,108 kWh · 167,075 EGP · 88.18 kW · 62.21% حصة الذروة من التكلفة. لو الأرقام دي ظهرت، الـBI **اتحقق منه فعليًا**.
5. **صوّر الصفحتين:** Executive Dashboard و Data Quality & Reconciliation. حطّهم في `docs/delivery/powerbi-evidence/` وسمّيهم `executive.png` و `quality.png`.
6. **File → Save As →** `SmartEnergy.pbix`. ده الملف اللي بيتسلّم لو الدكتور طلب `.pbix` — غير الـPBIP اللي في الريبو، الاتنين ليهم قيمة.
7. **Publish →** اختار workspace. محتاج حساب عمل/جامعة + Power BI Pro (التجربة ٦٠ يوم كافية فترة التسليم).
8. **من الماك بعد كده:** `app.powerbi.com` → افتح التقرير → **Edit** لو الحساب Pro، أو على الأقل **View + Screenshot + Share link**.
9. **احفظ الرابط** وسجّله في `docs/delivery/05-RUBRIC-READINESS.md` بدل سطر «الخطوة المفتوحة».

> لو الجامعة بتدّي حساب Microsoft 365: جرّب تدخل `app.powerbi.com` بالإيميل الجامعي الأول. لو دخل، يبقى عندك Service جاهز، ومحتاج بس خطوة ٤ و٧.

---

## 3. الطريق التاني: ويندوز سحابي (من غير أي جهاز ويندوز)

مناسب لو التحويل حصل خلاص ومفيش أي ويندوز قدامك.

1. **Azure for Students** — ١٠٠ دولار رصيد مجاني بإيميل الجامعة (بدون كارت).
2. اعمل **VM** صغيرة: Windows 11، مقاس `Standard_B2s` (٢ vCPU / ٤ جيجا) — كفاية.
3. **اتصل بيها من الماك** بتطبيق *Windows App* (Microsoft Remote Desktop).
4. اعمل خطوات القسم ٢ كلها جوه الـVM.
5. **اقفل الـVM (Deallocate) أو امسحها** بعد ما تخلص — كده التكلفة بتقف.

**التكلفة التقريبية:** ٠٫٠٤–٠٫٠٨ دولار للساعة → الجلسة كلها أقل من دولار من الرصيد المجاني.
**البديل المدفوع:** Windows 365 Cloud PC (~٣٠ دولار/شهر) لو الجامعة بتوفره — بيشتغل من أي متصفح على الماك.

---

## 4. الطريق التالت: ويندوز على الماك نفسه

1. **UTM** (مجاني) أو **Parallels** (مدفوع، أسرع).
2. نزّل **Windows 11 ARM** ISO من Microsoft.
3. ثبّت، وبعدين نزّل **Power BI Desktop x64** — بيشتغل تحت الـemulation على Apple Silicon.
4. اعمل خطوات القسم ٢.

**المساحة:** ~٢٥ جيجا. **الأداء:** كافي لـrefresh ونشر، مش مريح للشغل اليومي. **ملاحظة:** على أجهزة Intel Mac ممكن تستخدم Boot Camp.

---

## 5. آخر حل: أداة BI تانية على الماك

لو كل اللي فوق اتقفل، فيه بدائل بتشتغل على الماك أصلي:

- **Metabase** — مجاني ومفتوح المصدر، `docker run` على الماك، بيتوصل بـPostgreSQL مباشرة، وبيعمل KPI cards وبارات وmatrices قريبة جدًا من صفحة Executive Dashboard.
- **Tableau Public** — تطبيق ماك أصلي ومجاني، بس بينشر علنًا.

⚠️ **قبل ما تعمل ده، اتكلم مع الدكتور.** الـrubric بتقول «Power BI dashboard» صريح. لو وافق، الكلام يبقى كده:

> «مشروع Power BI موجود ومتحقق منه بالكامل كـPBIP… بس بيئة العرض عندي Mac، وDesktop ويندوز. فالعرض الحي على Metabase، على **نفس** الـstar schema ونفس المقاييس — مش نسخة تانية من الأرقام.»

والـPBIP يفضل دليل إنك تعرف Power BI، والفحصين يفضلوا شغالين على الماك.

---

## 6. إيه اللي تقوله للدكتور (نص جاهز)

> «مشروع Power BI مكتوب كـPBIP — ملفات نصية، مش صورة ولا mock-up. بيتحقق منه آليًا: ١٩ مقياس، صفحتين، ٣١ visual، وست علاقات، والفحص البنيوي بيعدّي. وفحص القبول بيشغّل **نفس** المقاييس على PostgreSQL ويطلع نفس الأرقام: 10,560 حقيقة، 66,108 كيلووات ساعة، 167,075 جنيه. اللي ما اتعملش هو فتحه في Desktop، لأن بيئتي Mac — والخطوة دي ليها مسار واضح ومكتوب.»

الكلام ده أقوى من إنك تسيب السؤال معلّق، لأن فيه: إيه اللي موجود، وإيه اللي متحقق، وإيه اللي ناقص وليه.

---

## 7. أوامر الماك — انسخ والصق

```bash
# المنصة كاملة
docker compose up -d
cd presentation && npm ci && npm run build && npm run start -- --port 3000

# فحص PBIP (بنية فقط)
./tools/powerbi-mac-check.sh

# فحص PBIP + قبول الأرقام على قاعدة البيانات
POSTGRES_DSN=postgresql://postgres:postgres@127.0.0.1:5432/postgres ./tools/powerbi-mac-check.sh

# لو psycopg مش متسطّب
python3 -m venv .venv && source .venv/bin/activate && pip install 'psycopg[binary]'
```

---

## 8. جدول القرار

| الطريق | الوقت | التكلفة | المخاطرة | امتى تختاره |
|---|---|---|---|---|
| جلسة ويندوز واحدة | ٣٠–٤٠ دقيقة | صفر | صفر | **دايمًا، وانت لسه على ويندوز** |
| Azure VM | ساعة (مع التثبيت) | < ١ دولار | متوسطة (إعداد) | خلاص بقيت على الماك |
| UTM على الماك | ٢–٣ ساعات | صفر (UTM) | متوسطة (أداء) | معندكش نت مستقر/حساب سحابي |
| Metabase / Tableau | ساعة | صفر | **عالية** (مخالفة للـrubric) | بعد موافقة الدكتور فقط |

---

## 9. تشيك ليست قبل ما تسيب الويندوز

- [ ] نزّلت Power BI Desktop وجرّبته يفتح PBIP واحد على الأقل
- [ ] عملت refresh للدفعة `DW-LOCAL-10K-20261203-A` وشفت الأرقام الخمسة
- [ ] صوّرت الصفحتين وحفظتهم في الريبو
- [ ] حفظت `SmartEnergy.pbix`
- [ ] نشرت على Service (لو فيه حساب) وسجّلت الرابط
- [ ] الريبو مرفوع على GitHub ومحدّث (`git push`)
- [ ] على الماك: Docker Desktop + Node 20 + Python 3

---

## 10. الحالة الحالية للملفات

| الملف | إيه فيه |
|---|---|
| `data-platform/analytics/powerbi/SmartEnergy.pbip` | مشروع Power BI القابل للفتح |
| `data-platform/analytics/powerbi/validate_powerbi_project.py` | الفحص البنيوي (stdlib، بيشتغل على الماك) |
| `data-platform/analytics/powerbi_acceptance_smoke.py` | فحص القبول على PostgreSQL |
| `tools/powerbi-mac-check.sh` | الأمر الواحد اللي بيشغّل الاتنين |
| `docs/delivery/06-FINAL-REPORT.pdf` §8 | شرح الموديل والمقاييس وحدود الدليل |
| `docs/delivery/05-RUBRIC-READINESS.md` §4 | سطر «الخطوة المفتوحة» اللي بيتقفل بعد الجلسة |
