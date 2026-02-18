// lib/metrics.ts
export type Metrics = {
  totalIntakes: number;
  blockedCount: number;
  attentionCount: number;
  okCount: number;

  decisionsGenerated: number;

  approvals: number;
  overrides: number;

  avgTimeToDecisionMs: number; // rolling average
};

type Store = {
  m: Metrics;
  caseTimers: Record<string, { intakeTs: number }>;
};

function getStore(): Store {
  const g = globalThis as any;
  if (!g.__clinical_metrics_store) {
    g.__clinical_metrics_store = {
      m: {
        totalIntakes: 0,
        blockedCount: 0,
        attentionCount: 0,
        okCount: 0,
        decisionsGenerated: 0,
        approvals: 0,
        overrides: 0,
        avgTimeToDecisionMs: 0,
      },
      caseTimers: {},
    } as Store;
  }
  return g.__clinical_metrics_store as Store;
}

export function recordIntake(caseId: string) {
  const s = getStore();
  s.m.totalIntakes += 1;
  s.caseTimers[caseId] = { intakeTs: Date.now() };
}

export function recordTrust(level: "OK" | "ATTENTION" | "BLOCKED") {
  const s = getStore();
  if (level === "OK") s.m.okCount += 1;
  if (level === "ATTENTION") s.m.attentionCount += 1;
  if (level === "BLOCKED") s.m.blockedCount += 1;
}

export function recordDecision(caseId: string) {
  const s = getStore();
  s.m.decisionsGenerated += 1;

  const t = s.caseTimers[caseId];
  if (t?.intakeTs) {
    const delta = Date.now() - t.intakeTs;
    // rolling avg
    const prev = s.m.avgTimeToDecisionMs;
    const n = s.m.decisionsGenerated;
    s.m.avgTimeToDecisionMs = prev === 0 ? delta : Math.round(prev + (delta - prev) / n);
  }
}

export function recordApproval(type: "APPROVE" | "OVERRIDE") {
  const s = getStore();
  if (type === "APPROVE") s.m.approvals += 1;
  if (type === "OVERRIDE") s.m.overrides += 1;
}

export function getMetrics() {
  return getStore().m;
}
