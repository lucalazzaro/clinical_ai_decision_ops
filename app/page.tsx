"use client";

import React, { useMemo, useState } from "react";

type TrustResult = {
  trustLevel: "OK" | "ATTENTION" | "BLOCKED";
  reasons: string[];
  reasonCodes: string[];
  normalized: {
    caseId: string;
    market?: string;
    age: number;
    symptoms: string[];
    vitals?: { heartRate?: number; temperature?: number };
    notes?: string;
    createdAt?: string;
  };
};

type DecisionResult = {
  recommendation: "PROCEED" | "REVIEW_REQUIRED" | "DO_NOT_PROCEED";
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  confidence: number;
  drivers: string[];
  evidence: { key: string; value: string }[];
  policyVersion: string;
};

function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

function Pill({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-2 text-sm border transition-all duration-200",
        active
          ? "bg-white text-black border-white shadow"
          : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:text-white"
      )}
    >
      {children}
    </button>
  );
}

function Card({
  title,
  eyebrow,
  children,
  rightSlot,
}: {
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/6 backdrop-blur p-6 md:p-7 shadow-[0_20px_80px_-40px_rgba(0,0,0,0.7)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          {eyebrow ? (
            <p className="text-xs uppercase tracking-widest text-white/50">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="mt-1 text-xl md:text-2xl font-semibold tracking-tight text-white">
            {title}
          </h2>
        </div>
        {rightSlot}
      </div>
      <div className="mt-5 text-white/80 leading-relaxed">{children}</div>
    </div>
  );
}

function Callout({
  label,
  text,
}: {
  label: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
      <p className="text-xs uppercase tracking-widest text-white/50">
        {label}
      </p>
      <p className="mt-2 text-sm text-white/80 leading-relaxed">{text}</p>
    </div>
  );
}

function Badge({
  tone,
  children,
}: {
  tone: "good" | "warn" | "bad" | "neutral";
  children: React.ReactNode;
}) {
  const cls =
    tone === "good"
      ? "bg-emerald-500/15 text-emerald-200 border-emerald-500/20"
      : tone === "warn"
      ? "bg-amber-500/15 text-amber-200 border-amber-500/20"
      : tone === "bad"
      ? "bg-rose-500/15 text-rose-200 border-rose-500/20"
      : "bg-white/10 text-white/70 border-white/10";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs",
        cls
      )}
    >
      {children}
    </span>
  );
}

function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/10 py-2">
      <div className="text-sm text-white/55">{k}</div>
      <div className="text-sm text-white/85 text-right">{v}</div>
    </div>
  );
}

function StatusLight({
  label,
  value,
  tone,
  hint,
}: {
  label: string;
  value: string;
  tone: "good" | "warn" | "bad" | "neutral";
  hint: string;
}) {
  const dot =
    tone === "good"
      ? "bg-emerald-400"
      : tone === "warn"
      ? "bg-amber-400"
      : tone === "bad"
      ? "bg-rose-400"
      : "bg-white/50";
  const ring =
    tone === "good"
      ? "shadow-[0_0_0_6px_rgba(52,211,153,0.10)]"
      : tone === "warn"
      ? "shadow-[0_0_0_6px_rgba(251,191,36,0.10)]"
      : tone === "bad"
      ? "shadow-[0_0_0_6px_rgba(244,63,94,0.10)]"
      : "shadow-[0_0_0_6px_rgba(255,255,255,0.06)]";
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-widest text-white/50">{label}</p>
        <Badge tone={tone}>{value}</Badge>
      </div>
      <div className="mt-3 flex items-start gap-3">
        <div className={cn("h-3 w-3 rounded-full mt-1", dot, ring)} />
        <p className="text-sm text-white/80 leading-relaxed">{hint}</p>
      </div>
    </div>
  );
}

function RulesPanel() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/4 p-5">
      <p className="text-xs uppercase tracking-widest text-white/50">
        System rules (governance in plain words)
      </p>
      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
          <p className="text-sm font-semibold text-white/90">1) Trust Gate first</p>
          <p className="mt-1 text-sm text-white/70">
            If data is unreliable, the system must stop. No “best guess” decisions.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
          <p className="text-sm font-semibold text-white/90">2) Explainability required</p>
          <p className="mt-1 text-sm text-white/70">
            Every recommendation must include reasons a human can understand.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
          <p className="text-sm font-semibold text-white/90">3) Human sign-off</p>
          <p className="mt-1 text-sm text-white/70">
            The system cannot act autonomously. Approve or override is mandatory.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
          <p className="text-sm font-semibold text-white/90">4) Audit + Monitoring</p>
          <p className="mt-1 text-sm text-white/70">
            If you can’t trace decisions and measure failures, you can’t scale safely.
          </p>
        </div>
      </div>
    </div>
  );
}

function FlowRail({ current }: { current: 0 | 1 | 2 | 3 }) {
  const items = [
    { t: "Intake", s: "Trust Gate" },
    { t: "Decision", s: "Explainable output" },
    { t: "Human", s: "Approve / Override" },
    { t: "Ops", s: "Audit & Metrics" },
  ];
  return (
    <div className="rounded-3xl border border-white/10 bg-white/4 p-4 md:p-5">
      <p className="text-xs uppercase tracking-widest text-white/50 mb-3">
        Architecture flow
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {items.map((it, i) => {
          const active = i === current;
          const done = i < current;
          return (
            <div
              key={it.t}
              className={cn(
                "rounded-2xl border p-4 transition-all duration-200",
                active
                  ? "border-white/20 bg-white/10"
                  : done
                  ? "border-white/15 bg-white/5"
                  : "border-white/10 bg-black/20"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-white/90">{it.t}</p>
                <span
                  className={cn(
                    "text-xs rounded-full px-2 py-1 border",
                    active
                      ? "border-white/20 text-white/80"
                      : done
                      ? "border-white/15 text-white/60"
                      : "border-white/10 text-white/40"
                  )}
                >
                  {active ? "Now" : done ? "Done" : "Next"}
                </span>
              </div>
              <p className="mt-1 text-sm text-white/60">{it.s}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const SCENARIOS: Array<{ name: string; subtitle: string; payload: any }> = [
  {
    name: "Clean case",
    subtitle: "Everything looks consistent → likely OK",
    payload: {
      caseId: "CASE-IT-001",
      market: "IT",
      age: 43,
      symptoms: ["Chest pain", "Fatigue"],
      vitals: { heartRate: 128, temperature: 38.9 },
      notes: "Patient reports chest pain after exertion. Needs review.",
    },
  },
  {
    name: "Missing vitals",
    subtitle: "Proceed, but more conservative → ATTENTION",
    payload: {
      caseId: "CASE-IT-002",
      market: "IT",
      age: 52,
      symptoms: ["fatigue", "shortness of breath"],
      vitals: {},
      notes: "Vitals not recorded yet.",
    },
  },
  {
    name: "Implausible temperature",
    subtitle: "Triggers safety check → ATTENTION",
    payload: {
      caseId: "CASE-IT-003",
      market: "IT",
      age: 29,
      symptoms: ["fever"],
      vitals: { temperature: 45 },
      notes: "Temperature likely incorrect input.",
    },
  },
  {
    name: "Invalid schema",
    subtitle: "Missing fields → BLOCKED",
    payload: {
      caseId: "CASE-IT-004",
      market: "IT",
      age: "forty", // invalid on purpose
      symptoms: [],
    },
  },
];

export default function Page() {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [input, setInput] = useState(() => JSON.stringify(SCENARIOS[0].payload, null, 2));
  const [trust, setTrust] = useState<TrustResult | null>(null);
  const [decision, setDecision] = useState<DecisionResult | null>(null);
  const [overrideReason, setOverrideReason] = useState("");
  const [approvalToast, setApprovalToast] = useState<{ ok: boolean; msg: string } | null>(null);

  const [showRaw, setShowRaw] = useState(false);
  const [ops, setOps] = useState<{ metrics: any; audit: any[] } | null>(null);

  const steps = useMemo(
    () => [
      { id: 0, title: "1) Intake & Trust Gate" },
      { id: 1, title: "2) Decision Support" },
      { id: 2, title: "3) Human Sign-off" },
      { id: 3, title: "4) Ops: Audit & Monitoring" },
    ],
    []
  );

  const trustTone =
    trust?.trustLevel === "OK" ? "good" : trust?.trustLevel === "ATTENTION" ? "warn" : trust?.trustLevel === "BLOCKED" ? "bad" : "neutral";

  const riskTone =
    decision?.riskLevel === "LOW" ? "good" : decision?.riskLevel === "MEDIUM" ? "warn" : decision?.riskLevel === "HIGH" ? "bad" : "neutral";

  async function runIntake() {
    setApprovalToast(null);
    setDecision(null);
    setOps(null);

    const payload = JSON.parse(input);
    const res = await fetch("/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setTrust(data.trust);
    setStep(1);
  }

  async function runDecision() {
    if (!trust) return;

    const res = await fetch("/api/decision", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trust }),
    });
    const data = await res.json();
    setDecision(data.decision);
    setStep(2);
  }

  async function doSignoff(action: "APPROVE" | "OVERRIDE") {
    if (!trust?.normalized?.caseId) return;

    const res = await fetch("/api/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caseId: trust.normalized.caseId,
        action,
        reason: action === "OVERRIDE" ? overrideReason : undefined,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setApprovalToast({ ok: false, msg: data?.error ?? "Action failed." });
      return;
    }

    setApprovalToast({
      ok: true,
      msg:
        action === "APPROVE"
          ? "Approved. The system can proceed safely."
          : "Override recorded with reason. Accountability preserved.",
    });
    setStep(3);
  }

  async function refreshOps() {
    const url = trust?.normalized?.caseId
      ? `/api/ops?caseId=${encodeURIComponent(trust.normalized.caseId)}`
      : "/api/ops";
    const res = await fetch(url);
    const data = await res.json();
    setOps(data);
  }

  function applyScenario(s: (typeof SCENARIOS)[number]) {
    setApprovalToast(null);
    setTrust(null);
    setDecision(null);
    setOps(null);
    setOverrideReason("");
    setInput(JSON.stringify(s.payload, null, 2));
    setStep(0);
  }

  return (
    <main className="min-h-screen text-white">
      {/* “Wow” background */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(1200px_circle_at_15%_10%,rgba(255,255,255,0.12),transparent_40%),radial-gradient(900px_circle_at_85%_25%,rgba(56,189,248,0.10),transparent_40%),radial-gradient(900px_circle_at_65%_85%,rgba(34,197,94,0.07),transparent_45%),linear-gradient(to_bottom,rgba(10,10,12,1),rgba(0,0,0,1))]" />

      <div className="max-w-6xl mx-auto px-6 py-14">
        <header className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-white/50">
                Governed clinical workflow demo
              </p>
              <h1 className="mt-2 text-4xl md:text-5xl font-bold tracking-tight">
                Clinical AI Decision Ops Platform
              </h1>
              <p className="mt-3 text-lg text-white/70 max-w-3xl">
                A readable, end-to-end example of how AI enters real workflows:{" "}
                <span className="text-white/85">
                  Trust Gate → Explainable Decision → Human Sign-off → Audit & Monitoring
                </span>
                .
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowRaw((v) => !v)}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white transition"
              >
                {showRaw ? "Hide raw details" : "View raw details"}
              </button>
            </div>
          </div>

          {/* Live status row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <StatusLight
              label="Trust Gate"
              value={trust ? trust.trustLevel : "Not run"}
              tone={trust ? (trustTone as any) : "neutral"}
              hint={
                trust
                  ? trust.trustLevel === "OK"
                    ? "Data looks consistent. The system is allowed to proceed."
                    : trust.trustLevel === "ATTENTION"
                    ? "Proceed carefully. The system will be conservative and request verification."
                    : "Blocked for safety. No actionable decision is generated."
                  : "Run Step 1 to verify whether the input can be trusted."
              }
            />
            <StatusLight
              label="Decision Risk"
              value={decision ? `${decision.riskLevel}` : "Not generated"}
              tone={decision ? (riskTone as any) : "neutral"}
              hint={
                decision
                  ? "Risk is explained with drivers. This supports accountability, not automation theatre."
                  : "Generate a decision in Step 2 after Trust Gate."
              }
            />
            <StatusLight
              label="Human Sign-off"
              value={approvalToast ? (approvalToast.ok ? "Recorded" : "Failed") : "Pending"}
              tone={approvalToast ? (approvalToast.ok ? "good" : "bad") : "neutral"}
              hint={
                approvalToast
                  ? approvalToast.msg
                  : "Approval or override is mandatory before any workflow action can be taken."
              }
            />
          </div>

          <FlowRail current={step} />
          <RulesPanel />

          <div className="flex flex-wrap gap-2">
            {steps.map((s) => (
              <Pill key={s.id} active={step === s.id} onClick={() => setStep(s.id as any)}>
                {s.title}
              </Pill>
            ))}
          </div>
        </header>

        <div className="mt-10 space-y-6">
          {/* STEP 0 */}
          {step === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card eyebrow="Start here" title="Pick a scenario (1 click)" rightSlot={<Badge tone="neutral">Try it</Badge>}>
                <p className="text-white/80">
                  These presets are designed to make the system behavior obvious even to non-technical readers.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3">
                  {SCENARIOS.map((s) => (
                    <button
                      key={s.name}
                      onClick={() => applyScenario(s)}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left hover:bg-white/10 transition"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-white/90">{s.name}</p>
                        <span className="text-xs text-white/50">Load</span>
                      </div>
                      <p className="mt-1 text-sm text-white/65">{s.subtitle}</p>
                    </button>
                  ))}
                </div>

                <div className="mt-5">
                  <Callout
                    label="What you are doing"
                    text="You are selecting a realistic input case. The Trust Gate will decide whether the system is allowed to proceed."
                  />
                </div>
              </Card>

              <Card eyebrow="Input" title="Case data (editable)" rightSlot={<Badge tone="neutral">Readable JSON</Badge>}>
                <p className="text-sm text-white/70">
                  You can still edit the data. This is here to show transparency — but the primary UI stays non-technical.
                </p>

                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="mt-4 w-full h-72 rounded-2xl bg-black/40 border border-white/10 p-4 text-sm text-white/85 focus:outline-none focus:ring-2 focus:ring-white/15"
                />

                <div className="mt-4">
                  <button
                    onClick={runIntake}
                    className="w-full rounded-2xl bg-white text-black font-medium px-4 py-3 hover:bg-white/90 transition"
                  >
                    Run Trust Gate →
                  </button>
                </div>
              </Card>
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card eyebrow="Step 1 output" title="Trust Gate result (plain language)" rightSlot={<Badge tone={trustTone as any}>{trust?.trustLevel ?? "—"}</Badge>}>
                {trust ? (
                  <div className="space-y-4">
                    <Callout
                      label="What you are seeing now"
                      text="The Trust Gate explains whether the input is safe enough to generate a recommendation — and why."
                    />

                    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                      <p className="text-xs uppercase tracking-widest text-white/50">
                        Reasons (human readable)
                      </p>
                      <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-white/80">
                        {trust.reasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                      <p className="text-xs uppercase tracking-widest text-white/50">
                        Case snapshot
                      </p>
                      <div className="mt-2">
                        <KV k="Case ID" v={trust.normalized.caseId} />
                        <KV k="Market" v={trust.normalized.market ?? "—"} />
                        <KV k="Age" v={trust.normalized.age} />
                        <KV k="Symptoms" v={(trust.normalized.symptoms || []).join(", ")} />
                        <KV
                          k="Vitals"
                          v={
                            <>
                              HR: {trust.normalized.vitals?.heartRate ?? "—"} · Temp:{" "}
                              {trust.normalized.vitals?.temperature ?? "—"}
                            </>
                          }
                        />
                      </div>
                    </div>

                    {showRaw ? (
                      <div className="rounded-2xl border border-white/10 bg-black/40 p-4 text-xs overflow-auto">
                        <pre>{JSON.stringify(trust, null, 2)}</pre>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-white/70">Run Step 1 first.</p>
                )}
              </Card>

              <Card eyebrow="Next step" title="Generate explainable decision support" rightSlot={<Badge tone="neutral">Step 2</Badge>}>
                <p className="text-white/80">
                  Now the system generates a recommendation using governance rules + lightweight scoring — always with explanations.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3">
                  <Callout
                    label="What this produces"
                    text="Recommendation + risk level + confidence + a list of reasons (“drivers”)."
                  />
                  <Callout
                    label="Important note"
                    text="Confidence here is not ‘model accuracy’. It reflects internal consistency + policy clarity, and becomes conservative when data needs verification."
                  />
                </div>

                <button
                  onClick={runDecision}
                  disabled={!trust || trust.trustLevel === "BLOCKED"}
                  className={cn(
                    "mt-5 w-full rounded-2xl py-3 font-medium transition",
                    trust && trust.trustLevel !== "BLOCKED"
                      ? "bg-white text-black hover:bg-white/90"
                      : "bg-white/10 text-white/40 cursor-not-allowed"
                  )}
                >
                  Generate Decision →
                </button>

                {trust?.trustLevel === "BLOCKED" ? (
                  <p className="mt-3 text-sm text-rose-200/80">
                    Blocked records cannot proceed to decision support (by design).
                  </p>
                ) : null}
              </Card>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card eyebrow="Step 2 output" title="Decision support (readable)" rightSlot={<Badge tone={riskTone as any}>{decision?.riskLevel ?? "—"}</Badge>}>
                {decision ? (
                  <div className="space-y-4">
                    <Callout
                      label="What you are seeing now"
                      text="A recommendation designed to support clinicians: it includes risk level and the reasons behind it."
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="neutral">{decision.recommendation}</Badge>
                      <Badge tone={riskTone as any}>{decision.riskLevel} risk</Badge>
                      <Badge tone="neutral">
                        Confidence: {Math.round((decision.confidence ?? 0) * 100)}%
                      </Badge>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                      <p className="text-xs uppercase tracking-widest text-white/50">
                        Explanation (drivers)
                      </p>
                      <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-white/80">
                        {decision.drivers.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                      <p className="text-xs uppercase tracking-widest text-white/50">
                        Governance version
                      </p>
                      <p className="mt-2 text-sm text-white/80">
                        Policy version: <span className="font-semibold">{decision.policyVersion}</span>
                      </p>
                    </div>

                    {showRaw ? (
                      <div className="rounded-2xl border border-white/10 bg-black/40 p-4 text-xs overflow-auto">
                        <pre>{JSON.stringify(decision, null, 2)}</pre>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-white/70">Generate the decision first.</p>
                )}
              </Card>

              <Card eyebrow="Mandatory" title="Human sign-off (approve / override)" rightSlot={<Badge tone="neutral">Accountability</Badge>}>
                <p className="text-white/80">
                  This is where responsibility stays human. The system cannot act without explicit sign-off.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3">
                  <Callout
                    label="Why it matters"
                    text="Human-in-the-loop prevents silent automation and preserves accountability in regulated workflows."
                  />
                  <Callout
                    label="Governance rule"
                    text="Overrides require a reason. That reason becomes part of the audit trail."
                  />
                </div>

                <div className="mt-5 space-y-3">
                  <button
                    onClick={() => doSignoff("APPROVE")}
                    disabled={!decision}
                    className={cn(
                      "w-full rounded-2xl py-3 font-medium transition",
                      decision ? "bg-white text-black hover:bg-white/90" : "bg-white/10 text-white/40 cursor-not-allowed"
                    )}
                  >
                    Approve recommendation
                  </button>

                  <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                    <p className="text-sm text-white/75">
                      Override requires a short explanation (intentional).
                    </p>
                    <input
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      placeholder="Override reason (min 8 characters)…"
                      className="mt-3 w-full rounded-2xl bg-black/40 border border-white/10 px-3 py-2 text-sm text-white/85 focus:outline-none focus:ring-2 focus:ring-white/15"
                    />
                    <button
                      onClick={() => doSignoff("OVERRIDE")}
                      disabled={!decision}
                      className={cn(
                        "mt-3 w-full rounded-2xl py-3 font-medium transition border",
                        decision
                          ? "border-white/15 bg-white/5 text-white hover:bg-white/10"
                          : "border-white/10 bg-white/5 text-white/40 cursor-not-allowed"
                      )}
                    >
                      Override recommendation
                    </button>
                  </div>

                  {approvalToast ? (
                    <div
                      className={cn(
                        "rounded-2xl border p-4",
                        approvalToast.ok
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-100"
                          : "border-rose-500/20 bg-rose-500/10 text-rose-100"
                      )}
                    >
                      <p className="text-sm">{approvalToast.msg}</p>
                    </div>
                  ) : null}
                </div>

                <div className="mt-5">
                  <button
                    onClick={async () => {
                      await refreshOps();
                      setStep(3);
                    }}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10 transition"
                  >
                    Go to Ops view →
                  </button>
                </div>
              </Card>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card eyebrow="Step 4" title="Ops view: monitoring + audit trail" rightSlot={<Badge tone="neutral">Enterprise</Badge>}>
                <p className="text-white/80">
                  This is what makes the system deployable: metrics to detect issues and an audit trail for accountability.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3">
                  <Callout
                    label="What you are seeing now"
                    text="System-level health indicators (blocked rate, overrides, time-to-decision) and a trace of actions."
                  />
                  <Callout
                    label="Why this matters"
                    text="Scaling AI safely means measuring failures and tracing decisions, not hoping it ‘just works’."
                  />
                </div>

                <button
                  onClick={refreshOps}
                  className="mt-5 w-full rounded-2xl bg-white text-black font-medium py-3 hover:bg-white/90 transition"
                >
                  Refresh Ops Data
                </button>

                {showRaw && ops ? (
                  <div className="mt-5 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs overflow-auto">
                    <pre>{JSON.stringify(ops, null, 2)}</pre>
                  </div>
                ) : null}
              </Card>

              <Card eyebrow="Ops data" title="Readable metrics + timeline">
                {ops ? (
                  <div className="space-y-5">
                    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                      <p className="text-xs uppercase tracking-widest text-white/50">Key metrics</p>
                      <div className="mt-2">
                        <KV k="Total intakes" v={ops.metrics?.totalIntakes ?? "—"} />
                        <KV k="Blocked records" v={ops.metrics?.blockedCount ?? "—"} />
                        <KV k="Attention records" v={ops.metrics?.attentionCount ?? "—"} />
                        <KV k="Decisions generated" v={ops.metrics?.decisionsGenerated ?? "—"} />
                        <KV k="Approvals" v={ops.metrics?.approvals ?? "—"} />
                        <KV k="Overrides" v={ops.metrics?.overrides ?? "—"} />
                        <KV k="Avg time to decision (ms)" v={ops.metrics?.avgTimeToDecisionMs ?? "—"} />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                      <p className="text-xs uppercase tracking-widest text-white/50">Audit timeline</p>
                      <div className="mt-3 space-y-3">
                        {(ops.audit ?? []).slice(0, 10).map((e: any, idx: number) => (
                          <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-white/90">{e.eventType}</span>
                              <span className="text-xs text-white/50">{e.ts}</span>
                            </div>
                            <p className="mt-1 text-sm text-white/75">{e.summary}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <Badge tone="neutral">{e.actorRole}</Badge>
                              <Badge tone="neutral">Case: {e.caseId}</Badge>
                              {e.policyVersion ? <Badge tone="neutral">Policy: {e.policyVersion}</Badge> : null}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-white/70">
                    Click “Refresh Ops Data” to load monitoring and audit information.
                  </p>
                )}
              </Card>
            </div>
          )}
        </div>

        <footer className="mt-16 text-sm text-white/45">
          © {new Date().getFullYear()} — Governed AI · Human-in-the-loop · Decision Systems
        </footer>
      </div>
    </main>
  );
}
