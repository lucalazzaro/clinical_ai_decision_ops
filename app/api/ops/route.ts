// app/api/ops/route.ts
import { NextResponse } from "next/server";
import { listAuditEvents } from "@/lib/audit";
import { getMetrics } from "@/lib/metrics";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const caseId = url.searchParams.get("caseId") ?? undefined;

  return NextResponse.json({
    metrics: getMetrics(),
    audit: listAuditEvents(caseId),
  });
}

export const runtime = "nodejs";
