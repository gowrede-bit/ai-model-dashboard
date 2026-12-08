/**
 * The assistant-facing boundary around the evidence graph. The graph owns the stores and their
 * query rules; this adapter only bounds model-supplied input and preserves its plain-JSON result.
 */
export async function runEvidenceTool(args = {}, stores) {
  if (!stores) {
    // No stores means this deployment did not wire the history: say that, rather than call
    // every real model "unknown" because the catalogue it would have been checked against
    // was never handed over.
    return { ok: false, reason: 'evidence_unavailable' };
  }
  const requestedDays = Number(args?.days);
  const days = Number.isFinite(requestedDays)
    ? Math.min(90, Math.max(1, Math.trunc(requestedDays)))
    : 30;

  try {
    // Loaded at call time so the rest of the assistant remains usable if history storage is not
    // available in this deployment. The module itself contains no assistant or HTTP concerns.
    const { buildEvidenceGraph } = await import('../evidenceGraph.mjs');
    return await buildEvidenceGraph(stores, {
      modelId: args?.modelId,
      gatewayId: args?.gatewayId,
      days
    });
  } catch {
    return { ok: false, reason: 'evidence_unavailable' };
  }
}
