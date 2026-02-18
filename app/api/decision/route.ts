// app/api/decision/route.ts
import { NextResponse } from "next/server";
import { decide, TrustResult } from "@/lib/policies";
import { addAuditEvent, hashObject } from "@/lib/audit";
import { recordDecision } from "@/lib/metrics";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const trust = body?.trust as TrustResult | undefined;

  if (!trust?.normalized?.caseId) {
    return NextResponse.json(
      { error: "Missing trust object. Run Intake first." },
      { status: 400 }
    );
  }

  const caseId = trust.normalized.caseId;
  const inputHash = hashObject(trust);

  const decision = decide(trust);
  recordDecision(caseId);

  addAuditEvent({
    ts: new Date().toISOString(),
    eventType: "DECISION_GENERATED",
    caseId,
    actorRole: "SYSTEM",
    summary: `Decision generated: ${decision.recommendation} (${decision.riskLevel}).`,
    details: {
      recommendation: decision.recommendation,
      riskLevel: decision.riskLevel,
      confidence: decision.confidence,
      evidence: decision.evidence,
    },
    policyVersion: decision.policyVersion,
    inputHash,
  });

  return NextResponse.json({ decision });
}

export const runtime = "nodejs";
