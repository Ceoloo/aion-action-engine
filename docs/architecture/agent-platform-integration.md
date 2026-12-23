# Action Engine integration — proposed

Keep the action queue as a workspace satellite. Action Objects represent recommendations and operational intent, not canonical execution or authority. Existing shadow decision analytics remain non-gating and external analytics disabled for protected information.

## Migration
- Map action type to reviewed Runtime serviceKey; build scoped context pack and minimize payload. Do not forward client role or raw credentials.
- Submit authenticated command through existing Runtime ingress; persist action-to-run/execution correlation using a stable submission key. Unknown submission must reconcile before retry; do not assume gateway idempotency without proof.
- Local approve may record operator intent but cannot authorize a governed side effect; Runtime/Core must issue the authoritative approval. Only an authenticated human with permission may decide.
- Reflect authoritative run/approval/execution state; mark completed only on verified outcome. Keep the existing local prototype path isolated and non-public; shadow integration first, then opt-in after isolation tests.

## Acceptance
Duplicate submissions, expired authority, cross-tenant IDs, rejected approvals, restart, missing outcome, ambiguous provider action and event replay. No direct provider mutation, no independent role map authorizing side effects, no automatic PostHog export of protected traces. Product-local queue storage remains separate from canonical runs; Data changes require review.

## Cross-repository invariants
- Proposed architecture; requires ratification in aion-docs before implementation or activation. Existing ADR-002, ADR-003, ADR-016 and platform contract lock remain binding.
- Core decides; Runtime is the sole governed command ingress; Data persists canonical truth. Satellites are authenticated clients/adapters, never alternative authorization authorities.
- Use existing tenant, actor, run, execution and approval identifiers and pinned contracts. Never trust client-asserted tenant or role. Fail closed on missing/stale authority; no public inference for protected data.
- No production activation, migration, remote execution, or credential changes are authorized by this document.
- Shared proposal: https://github.com/Ceoloo/aion-docs/blob/architecture/sovereign-platform-consolidation/architecture/agent-platform-consolidation.md
