import { z } from "zod";

export const uuidSchema = z.uuid();

export const damageItemInputSchema = z.object({
  category: z.string().min(1).max(80),
  declaredSeverity: z.enum(["low", "medium", "high", "critical"]),
  description: z.string().min(1).max(3000),
  observations: z.string().max(3000).optional(),
});

export const needInputSchema = z.object({
  category: z.string().min(1).max(80),
  declaredPriority: z.enum(["low", "medium", "high", "urgent"]),
  description: z.string().min(1).max(3000),
  quantity: z.number().nonnegative().optional(),
});

export const evidenceMetadataInputSchema = z.object({
  damageItemId: uuidSchema.optional(),
  storagePath: z.string().min(3).max(600),
  fileHash: z.string().min(16).max(256).optional(),
  mimeType: z.string().min(3).max(120),
  fileSize: z.number().int().nonnegative(),
  description: z.string().max(1000).optional(),
  capturedAt: z.string().datetime().optional(),
  uploadedAt: z.string().datetime().optional(),
});

export const createCaseSchema = z.object({
  id: uuidSchema.optional(),
  idempotencyKey: z.string().min(8).max(160).optional(),
  propertyType: z.string().min(1).max(80),
  state: z.string().min(1).max(80),
  municipality: z.string().min(1).max(120),
  sector: z.string().max(160).optional(),
  exactAddress: z.string().max(300).optional(),
  affectedPeople: z.number().int().nonnegative().default(1),
  damageDate: z.string().date().optional(),
  damageItems: z.array(damageItemInputSchema).default([]),
  needs: z.array(needInputSchema).default([]),
  evidenceFiles: z.array(evidenceMetadataInputSchema).default([]),
});

export const updateCaseSchema = createCaseSchema
  .partial()
  .omit({ damageItems: true, needs: true, evidenceFiles: true });

export const publicCodeSchema = z.string().regex(/^DLV-[A-F0-9]{12}$/);
