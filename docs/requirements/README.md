# Requirements Management & Attribution Framework

> **Academic Basis:** `Lecture 4 , 5 - Requirements Determination.pdf` (pp. 5–32) and `Assignment3-System-Requirement-Determination.pdf` (pp. 2–11) by **Prof. Dr. Farouk Ibrahim**.

---

## 1. Stable Identifier Scheme

Every requirement and academic objective in `smart-energy-platform/` carries a permanent, non-reusable identifier:

| Prefix | Meaning | Course / Classification Link |
| :--- | :--- | :--- |
| `ASE-###` | Official **Advanced Software Engineering** academic concept/deliverable | Directly cited from ASE lectures/overview/assignments |
| `DW-###` | Official **Data Warehousing** academic concept/deliverable | Directly cited from DW lectures/overview/assignments |
| `BR-###` | **Business Requirement** (Outcome + Group + Action) | Lecture 4–5, pp. 7, 10–11 |
| `SR-###` | **Stakeholder Requirement** (`As a [stakeholder], I can [do/know] to [goal]`) | Lecture 4–5, pp. 7, 12–13 |
| `FR-###` | **Solution — Functional Requirement** (specific system behavior) | Lecture 4–5, pp. 8, 14, 22–23 |
| `NFR-###` | **Solution — Verifiable Non-Functional Requirement** (`number + unit + condition`; tagged `Product` / `Organizational` / `External`) | Lecture 4–5, pp. 26–32; Assignment 3, pp. 6, 8 |
| `TR-###` | **Transition Requirement** (temporary as-is → to-be migration/training) | Lecture 4–5, pp. 9, 17–18 |
| `RULE-###` | **Domain Business Rule / Invariant** (validation, idempotency, thresholds, data quality) | Explicit domain constraints & data governance |

---

## 2. Mandatory Three-Way Source Attribution

Every entry in [`REQUIREMENTS_BASELINE.md`](./REQUIREMENTS_BASELINE.md) and [`TRACEABILITY_MATRIX.md`](./TRACEABILITY_MATRIX.md) MUST be labeled with its origin so academic claims are never inflated:
1. **`[ACADEMIC]`** — Explicitly taught or required in Prof. Farouk's primary lectures/assignments (with exact filename & page number).
2. **`[PROJECT-PROPOSED]`** — Proposed Smart Energy domain scope from the team planning document (`خطة وتوزيع مهام مشروع إدارة الطاقة الذكية (7 أيام).pdf`) — awaiting owner confirmation.
3. **`[ENGINEERING-REC]`** — Professional engineering practice added to strengthen reliability, governance, or reproducibility.

---

## 3. Documents in This Directory

- [`REQUIREMENTS_BASELINE.md`](./REQUIREMENTS_BASELINE.md) — Candidate Smart Energy SRS skeleton organized strictly by Prof. Farouk's 4-type schema (Business → Stakeholder → Solution Functional/NFR → Transition) + Business Rules & Constraints.
- [`TRACEABILITY_MATRIX.md`](./TRACEABILITY_MATRIX.md) — End-to-end chain: `Academic Concept → Requirement → Architecture Component → Implementation → Test → Evidence`.
