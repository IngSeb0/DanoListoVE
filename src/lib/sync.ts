import { offlineDb, type LocalOutboxEvent } from "@/lib/offline-db";

const MAX_ATTEMPTS = 5;

function nextBackoff(attempts: number) {
  return Math.min(60_000, 1000 * 2 ** attempts);
}

function endpointFor(event: LocalOutboxEvent) {
  if (event.eventType === "case.create") return "/api/cases";
  if (event.eventType === "case.update") return `/api/cases/${event.caseId}`;
  if (event.eventType === "case.finalize") return `/api/cases/${event.caseId}/finalize`;
  return `/api/cases/${event.caseId}/deletion-request`;
}

function methodFor(event: LocalOutboxEvent) {
  if (event.eventType === "case.update") return "PATCH";
  return "POST";
}

export async function enqueueLocalEvent(event: Omit<LocalOutboxEvent, "status" | "attempts" | "createdAt">) {
  await offlineDb.outbox.put({
    ...event,
    status: "pending",
    attempts: 0,
    createdAt: new Date().toISOString(),
  });
}

export async function syncPendingEvents() {
  if (typeof navigator !== "undefined" && !navigator.onLine) return;

  const now = new Date();
  const events = await offlineDb.outbox
    .where("status")
    .anyOf("pending", "error")
    .toArray();

  for (const event of events) {
    if (event.nextAttemptAt && new Date(event.nextAttemptAt) > now) continue;
    if (event.attempts >= MAX_ATTEMPTS) continue;

    await offlineDb.outbox.update(event.id, { status: "syncing" });

    try {
      const response = await fetch(endpointFor(event), {
        method: methodFor(event),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(typeof event.payload === "object" && event.payload ? event.payload : {}),
          idempotencyKey: event.idempotencyKey,
        }),
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Sync failed with status ${response.status}`);
      }

      await offlineDb.outbox.update(event.id, { status: "synced", lastError: undefined });
      await offlineDb.caseDrafts.update(event.caseId, {
        status: "synced",
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      const attempts = event.attempts + 1;
      await offlineDb.outbox.update(event.id, {
        status: "error",
        attempts,
        nextAttemptAt: new Date(Date.now() + nextBackoff(attempts)).toISOString(),
        lastError: error instanceof Error ? error.message : "Unknown sync error",
      });
      await offlineDb.caseDrafts.update(event.caseId, {
        status: "error",
        updatedAt: new Date().toISOString(),
      });
    }
  }
}
