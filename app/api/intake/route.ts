// app/api/intake/route.ts
import { NextResponse } from "next/server";
import { trustGate } from "@/lib/policies";
import { addAuditEvent, hashObject } from "@/lib/audit";
import { recordIntake, recordTrust } from "@/lib/metrics";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));

  const inputHash = hashObject(body);
  const caseId = typeof body?.caseId === "string" ? body.caseId : "UNKNOWN";

  recordIntake(caseId);

  addAuditEvent({
    ts: new Date().toISOString(),
    eventType: "INTAKE_RECEIVED",
    caseId,
    actorRole: "SYSTEM",
    summary: "Case received by the system.",
    details: { inputHash },
    inputHash,
  });

  const trust = trustGate(body);
  recordTrust(trust.trustLevel);

  addAuditEvent({
    ts: new Date().toISOString(),
    eventType: "TRUST_GATE_RESULT",
    caseId: trust.normalized.caseId,
    actorRole: "SYSTEM",
    summary: `Trust Gate classified the record as ${trust.trustLevel}.`,
    details: { trustLevel: trust.trustLevel, reasonCodes: trust.reasonCodes },
    inputHash,
  });

  return NextResponse.json({ trust });
}

export const runtime = "nodejs";
