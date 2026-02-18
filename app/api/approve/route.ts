// app/api/approve/route.ts
import { NextResponse } from "next/server";
import { addAuditEvent } from "@/lib/audit";
import { recordApproval } from "@/lib/metrics";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));

  const caseId = body?.caseId as string | undefined;
  const action = body?.action as "APPROVE" | "OVERRIDE" | undefined;
  const reason = body?.reason as string | undefined;

  if (!caseId || !action) {
    return NextResponse.json({ error: "Missing caseId or action." }, { status: 400 });
  }

  if (action === "OVERRIDE" && (!reason || reason.trim().length < 8)) {
    return NextResponse.json(
      { error: "Override requires a clear reason (min 8 characters)." },
      { status: 400 }
    );
  }

  recordApproval(action);

  addAuditEvent({
    ts: new Date().toISOString(),
    eventType: action === "APPROVE" ? "HUMAN_APPROVAL" : "HUMAN_OVERRIDE",
    caseId,
    actorRole: "CLINICIAN",
    summary:
      action === "APPROVE"
        ? "Clinician approved the system recommendation."
        : "Clinician overrode the system recommendation.",
    details: { action, reason: reason ?? null },
  });

  return NextResponse.json({ ok: true });
}

export const runtime = "nodejs";
