import Dexie, { type EntityTable } from "dexie";

export type LocalSyncStatus = "local" | "pending" | "syncing" | "synced" | "error";

export type LocalCaseDraft = {
  id: string;
  payload: unknown;
  idempotencyKey: string;
  status: LocalSyncStatus;
  syncVersion: number;
  attempts: number;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
};

export type LocalOutboxEvent = {
  id: string;
  caseId: string;
  eventType: "case.create" | "case.update" | "case.finalize" | "case.delete.request";
  payload: unknown;
  idempotencyKey: string;
  status: LocalSyncStatus;
  attempts: number;
  nextAttemptAt?: string;
  lastError?: string;
  createdAt: string;
};

export const offlineDb = new Dexie("danolistove") as Dexie & {
  caseDrafts: EntityTable<LocalCaseDraft, "id">;
  outbox: EntityTable<LocalOutboxEvent, "id">;
};

offlineDb.version(1).stores({
  caseDrafts: "id, status, updatedAt",
  outbox: "id, caseId, status, nextAttemptAt, createdAt",
});

export function createIdempotencyKey(prefix: string) {
  return `${prefix}:${crypto.randomUUID()}`;
}
