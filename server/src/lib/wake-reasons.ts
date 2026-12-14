import { DEFERRED_WAKE_CONTEXT_KEY } from "./queued-comment-context.js";
import { readObject } from "./objects.js";

export const RETRY_FAILED_RUN_WAKE_REASON = "retry_failed_run";
export const TASK_RETRY_WAKE_REASON = "task_retry";
export const ISSUE_RECOVERY_ACTION_RESTORED_WAKE_REASON = "issue_recovery_action_restored";
export const ISSUE_CONTINUATION_NEEDED_WAKE_REASON = "issue_continuation_needed";

export const PERSON_RECOVERY_WAKE_REASONS = new Set([
  RETRY_FAILED_RUN_WAKE_REASON,
  TASK_RETRY_WAKE_REASON,
  ISSUE_RECOVERY_ACTION_RESTORED_WAKE_REASON,
]);

const PERSON_RECOVERY_WAKE_MARKERS = [
  "manualUserWake",
  "taskRetry",
  "recoveryActionId",
  "approvalId",
  "resumeIntent",
  "interruptedRunId",
  "taskRetryRequestId",
  "failedRunId",
] as const;

function acceptedConnectionRepair(
  payload: Record<string, unknown>,
  context: Record<string, unknown>,
): boolean {
  return (
    (payload.interactionId != null || context.interactionId != null)
    && (payload.interactionKind ?? context.interactionKind) === "connection_intent"
    && (payload.interactionStatus ?? context.interactionStatus) === "accepted"
  );
}

export function isPersonRecoveryWakeup(request: {
  requestedByActorType?: string | null;
  reason?: string | null;
  payload?: Record<string, unknown> | null;
}): boolean {
  if (request.requestedByActorType !== "user") return false;
  const payload = readObject(request.payload) ?? {};
  const context = readObject(payload[DEFERRED_WAKE_CONTEXT_KEY]) ?? {};
  if (payload.slackBoardComment === true || context.slackBoardComment === true) {
    return false;
  }
  return (
    PERSON_RECOVERY_WAKE_REASONS.has(request.reason ?? "") ||
    acceptedConnectionRepair(payload, context) ||
    PERSON_RECOVERY_WAKE_MARKERS.some(
      (key) => payload[key] != null || context[key] != null,
    )
  );
}
