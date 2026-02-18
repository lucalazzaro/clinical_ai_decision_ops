// lib/audit.ts
import crypto from "crypto";

export type AuditEvent = {
  ts: string;
  eventType:
    | "INTAKE_RECEIVED"
    | "TRUST_GATE_RESULT"
    | "DECISION_GENERATED"
    | "HUMAN_APPROVAL"
    | "HUMAN_OVERRIDE";
  caseId: string;
  actorRole: "SYSTEM" | "CLINICIAN" | "OPS";
  summary: string;
  details: Record<string, any>;
  policyVersion?: string;
  inputHash?: string;
};

type Store = {
  events: AuditEvent[];
};

function getStore(): Store {
  const g = globalThis as any;
  if (!g.__clinical_audit_store) {
    g.__clinical_audit_store = { events: [] } as Store;
  }
  return g.__clinical_audit_store as Store;
}

export function hashObject(obj: unknown): string {
  const json = JSON.stringify(obj, Object.keys(obj as any).sort());
  return crypto.createHash("sha256").update(json).digest("hex").slice(0, 16);
}

export function addAuditEvent(e: AuditEvent) {
  const store = getStore();
  store.events.unshift(e); // newest first
  // cap memory
  store.events = store.events.slice(0, 200);
}

export function listAuditEvents(caseId?: string): AuditEvent[] {
  const store = getStore();
  if (!caseId) return store.events;
  return store.events.filter((e) => e.caseId === caseId);
}
