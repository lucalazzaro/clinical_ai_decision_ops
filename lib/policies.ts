// lib/policies.ts
import { z } from "zod";

export const CaseSchema = z.object({
  caseId: z.string().min(3),
  market: z.enum(["IT", "EU", "UK", "US"]).default("IT"),
  age: z.number().int().min(0).max(120),
  symptoms: z.array(z.string().min(2)).min(1),
  vitals: z.object({
    heartRate: z.number().int().min(20).max(220).optional(),
    temperature: z.number().min(30).max(45).optional(),
  }),
  notes: z.string().max(1000).optional(),
  createdAt: z.string().optional(), // ISO
});

export type ClinicalCase = z.infer<typeof CaseSchema>;

export type TrustLevel = "OK" | "ATTENTION" | "BLOCKED";

export type TrustResult = {
  trustLevel: TrustLevel;
  reasons: string[];         // human-readable
  reasonCodes: string[];     // machine-readable
  normalized: ClinicalCase;
};

export type DecisionResult = {
  recommendation: "PROCEED" | "REVIEW_REQUIRED" | "DO_NOT_PROCEED";
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  confidence: number; // 0..1 (explain in README: “system confidence”, not model accuracy)
  drivers: string[];  // human-readable explanation
  evidence: { key: string; value: string }[];
  policyVersion: string;
};

export const POLICY_VERSION = "2026.02.18";

/**
 * Trust Gate:
 * - validate schema
 * - apply plausibility checks
 * - assign trust level
 */
export function trustGate(input: unknown): TrustResult {
  const parsed = CaseSchema.safeParse(input);

  const reasons: string[] = [];
  const reasonCodes: string[] = [];

  if (!parsed.success) {
    // hard block: schema invalid
    return {
      trustLevel: "BLOCKED",
      reasons: ["Missing or invalid fields. The record cannot be safely processed."],
      reasonCodes: ["SCHEMA_INVALID"],
      // best-effort normalized fallback to avoid undefined
      normalized: {
        caseId: "INVALID",
        market: "IT",
        age: 0,
        symptoms: ["invalid"],
        vitals: {},
        notes: "",
        createdAt: new Date().toISOString(),
      },
    };
  }

  const normalized: ClinicalCase = {
    ...parsed.data,
    createdAt: parsed.data.createdAt ?? new Date().toISOString(),
    symptoms: parsed.data.symptoms.map((s) => s.trim().toLowerCase()).filter(Boolean),
  };

  // plausibility checks (simple but realistic)
  if (normalized.age < 1) {
    reasons.push("Age is very low. Please verify if this is correct.");
    reasonCodes.push("AGE_IMPLAUSIBLE");
  }
  if (normalized.symptoms.length > 12) {
    reasons.push("Unusually high number of symptoms. Please confirm the input.");
    reasonCodes.push("SYMPTOMS_TOO_MANY");
  }
  if (normalized.vitals.temperature && (normalized.vitals.temperature < 34 || normalized.vitals.temperature > 41)) {
    reasons.push("Temperature value is outside expected clinical range. Please verify.");
    reasonCodes.push("TEMP_OUT_OF_RANGE");
  }
  if (normalized.vitals.heartRate && (normalized.vitals.heartRate < 35 || normalized.vitals.heartRate > 180)) {
    reasons.push("Heart rate value is outside typical range. Please verify.");
    reasonCodes.push("HR_OUT_OF_RANGE");
  }

  // missing key signals triggers attention
  if (!normalized.vitals.temperature && !normalized.vitals.heartRate) {
    reasons.push("No vitals provided. The system can proceed, but recommendations will be conservative.");
    reasonCodes.push("VITALS_MISSING");
  }

  // determine trust level
  const hardBlockCodes = ["SCHEMA_INVALID"];
  const block = reasonCodes.some((c) => hardBlockCodes.includes(c));
  if (block) {
    return { trustLevel: "BLOCKED", reasons, reasonCodes, normalized };
  }

  const attention = reasonCodes.length > 0;
  return {
    trustLevel: attention ? "ATTENTION" : "OK",
    reasons: attention ? reasons : ["Input looks consistent. Safe to proceed."],
    reasonCodes: attention ? reasonCodes : ["OK"],
    normalized,
  };
}

/**
 * Decision Support (hybrid):
 * - deterministic policy checks (governance)
 * - lightweight scoring (not a black-box model)
 * - output must be explainable
 */
export function decide(trust: TrustResult): DecisionResult {
  const c = trust.normalized;

  const drivers: string[] = [];
  const evidence: { key: string; value: string }[] = [];

  // Governance constraints first:
  if (trust.trustLevel === "BLOCKED") {
    return {
      recommendation: "DO_NOT_PROCEED",
      riskLevel: "HIGH",
      confidence: 0.95,
      drivers: [
        "Record is blocked by the Trust Gate.",
        "The system will not generate an actionable recommendation on untrusted data.",
      ],
      evidence: [{ key: "trustLevel", value: "BLOCKED" }],
      policyVersion: POLICY_VERSION,
    };
  }

  // Light scoring (interpretable)
  let score = 0;

  // Simple signals
  if (c.symptoms.includes("chest pain")) {
    score += 4;
    drivers.push("Chest pain present → higher clinical risk.");
    evidence.push({ key: "symptom", value: "chest pain" });
  }

  if (c.vitals.temperature && c.vitals.temperature >= 39) {
    score += 2;
    drivers.push("High temperature → potential acute condition.");
    evidence.push({ key: "temperature", value: String(c.vitals.temperature) });
  }

  if (c.vitals.heartRate && c.vitals.heartRate >= 120) {
    score += 2;
    drivers.push("High heart rate → possible instability.");
    evidence.push({ key: "heartRate", value: String(c.vitals.heartRate) });
  }

  if (trust.trustLevel === "ATTENTION") {
    score += 1;
    drivers.push("Input requires verification → recommendation is conservative.");
    evidence.push({ key: "trustLevel", value: "ATTENTION" });
  } else {
    evidence.push({ key: "trustLevel", value: "OK" });
  }

  // Translate score to risk + recommendation
  let riskLevel: DecisionResult["riskLevel"] = "LOW";
  let recommendation: DecisionResult["recommendation"] = "PROCEED";

  if (score >= 5) {
    riskLevel = "HIGH";
    recommendation = "REVIEW_REQUIRED";
    drivers.push("Overall signals indicate high risk → clinician review required.");
  } else if (score >= 3) {
    riskLevel = "MEDIUM";
    recommendation = "REVIEW_REQUIRED";
    drivers.push("Signals indicate moderate risk → clinician review recommended.");
  } else {
    riskLevel = "LOW";
    recommendation = "PROCEED";
    drivers.push("No major risk signals detected → proceed with standard workflow.");
  }

  // Confidence: not accuracy. It reflects internal consistency + policy clarity.
  // Conservative with ATTENTION.
  const confidenceBase = trust.trustLevel === "ATTENTION" ? 0.55 : 0.7;
  const confidence = Math.min(0.9, confidenceBase + score * 0.03);

  return {
    recommendation,
    riskLevel,
    confidence,
    drivers,
    evidence,
    policyVersion: POLICY_VERSION,
  };
}
