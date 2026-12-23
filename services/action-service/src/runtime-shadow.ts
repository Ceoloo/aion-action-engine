/** Read-only shadow projection. Never submits or mutates actions. The caller must
 * obtain the link and snapshot from authenticated, tenant-scoped server storage.
 * No browser-provided identity or status may be passed here as authority. */
export interface TrustedActionLink {
  actionId: string;
  tenantId: string;
  runId: string;
  executionId: string;
}
export type ShadowState = "unavailable" | "reconciliation_required" |
  "awaiting_approval" | "running" | "outcome_pending" | "verified_outcome" |
  "denied" | "failed" | "cancelled";
function object(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined;
}
export function projectRuntimeShadow(link: TrustedActionLink, snapshot: unknown,
  outcomeEvidence?: unknown): ShadowState {
  if (![link.actionId, link.tenantId, link.runId, link.executionId].every(v => typeof v === "string" && v.length > 0)) return "unavailable";
  const row = object(snapshot);
  if (!row || row.tenantId !== link.tenantId || row.runId !== link.runId ||
      row.executionId !== link.executionId) return "unavailable";
  const meta = object(row.metadata);
  if (meta?.indeterminate === true || meta?.reconciliationRequired === true ||
      row.status === "reconciliation_required") return "reconciliation_required";
  switch (row.status) {
    case "awaiting_approval": return "awaiting_approval";
    case "created": case "evaluating": case "approved": case "executing": return "running";
    case "succeeded": {
      // An execution result alone is not a verified business outcome.
      const evidence = object(outcomeEvidence);
      return typeof row.outcomeId === "string" && row.outcomeId.length > 0 &&
        evidence?.outcomeId === row.outcomeId && evidence?.tenantId === link.tenantId &&
        evidence?.executionId === link.executionId && evidence?.verified === true
        ? "verified_outcome" : "outcome_pending";
    }
    case "denied": return "denied";
    // Existing Core uses failed for some ambiguous results. Without authoritative
    // reconciliation evidence do not advertise definitive failure or enable retry.
    case "failed": return "reconciliation_required";
    case "cancelled": return "cancelled";
    default: return "unavailable";
  }
}
