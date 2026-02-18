# Clinical AI Decision Ops Platform (Demo)

A product-style demo that shows how AI becomes *deployable* in regulated workflows:

**Trust Gate → Explainable Decision Support → Human Sign-off → Audit & Monitoring**

This is intentionally **not** a “chatbot demo”.  
It’s an end-to-end example of **governed decision systems**: reliability, accountability, and operational readiness.

---

## What this demo is (in plain language)

Imagine a clinical/operational case enters a system.

Before the system produces any recommendation, it must answer:

1) **Can we trust the input?**  
2) **If we recommend something, can we explain why?**  
3) **Who is accountable for the final decision?**  
4) **Can we monitor failures and audit what happened?**

This repository implements exactly that workflow.

---

## Key concepts this demo highlights

### 1) Trust Gate (data quality & safety)
The system evaluates whether the input is safe enough to proceed:

- **OK** → proceed normally  
- **ATTENTION** → proceed conservatively, request verification  
- **BLOCKED** → stop: no actionable decision is produced

Why: in regulated settings, **bad data is more dangerous than missing automation**.

### 2) Explainable Decision Support (not black-box)
If the Trust Gate allows it, the system generates:

- a recommendation (e.g., `PROCEED / REVIEW_REQUIRED / DO_NOT_PROCEED`)
- a risk level (`LOW / MEDIUM / HIGH`)
- a **confidence indicator** (NOT “accuracy”)
- **drivers** (human-readable reasons)

This design aims at *accountability* — users must understand the “why”.

### 3) Human-in-the-loop sign-off (accountability)
The system **never acts autonomously**.

A human must:
- **Approve** the recommendation, or
- **Override** it (with a mandatory reason)

Overrides are recorded and become part of the audit trail.

### 4) Ops: Audit & Monitoring (enterprise readiness)
The demo includes an operational view that typically exists in real deployments:

- metrics (blocked rate, overrides, time-to-decision, etc.)
- audit timeline (who did what, when, why, with policy versioning)

If you can’t **trace decisions** and **measure failure modes**, you can’t scale safely.

---

## Architecture overview

Input Case
↓
Trust Gate (validation + trust classification)
↓ (only if not BLOCKED)
Decision Support (explainable recommendation)
↓
Human Sign-off (approve / override + reason)
↓
Ops Layer (audit events + monitoring metrics)

---

## Demo UX (what you’ll see)

The UI is intentionally designed for both:
- **non-technical readers** (narrative panels, clear explanations)
- **technical readers** (optional “Raw details” toggle)

It also includes:
- **scenario presets** (clean case / missing vitals / implausible values / invalid schema)
- **one-click demo run** (to quickly show the flow end-to-end)

---

## Tech stack

- **Framework**: Next.js (App Router)
- **Validation & schemas**: Zod
- **API routes**: Next.js `app/api/*/route.ts`
- **Runtime**: Node.js (for server-side logic)
- **Styling**: TailwindCSS

---

## API endpoints (high level)

> Names assume default setup; adjust if your repo differs.

- `POST /api/intake`  
  Validates input, normalizes fields, returns `trust` output.

- `POST /api/decision`  
  Generates explainable decision support based on trusted input.

- `POST /api/approve`  
  Records human approval or override (override requires reason).

- `GET /api/ops`  
  Returns monitoring metrics and audit events.  
  Optional query: `?caseId=...`

---

## Local setup

### Prerequisites
- Node.js 18+ (recommended)
- npm

### Install
```bash
npm install

### Run locally
npm run dev
Open:
http://localhost:3000

How to use (suggested flow)

Pick a scenario preset (e.g., “Missing vitals”)
Run the Trust Gate
Generate Decision Support
Approve or Override
Open Ops view and inspect audit + metrics
Design philosophy
This project deliberately avoids “innovation theatre”.
Governance is a system constraint, not an afterthought
Human accountability is explicit
Failures are visible, measurable, and auditable
The UI is narrative-first, not JSON-first

Disclaimer

This is a demo intended to showcase architecture and governance patterns.
It does not provide medical advice and does not replace clinical judgement.

Author
Luca Lazzaro

LinkedIn: <www.linkedin.com/in/luca-lazzaro-54888787>
Portfolio: <https://lucalazzaro-ai-medtech-portfolio-jab235x4b.vercel.app/>
GitHub: <https://github.com/lucalazzaro>