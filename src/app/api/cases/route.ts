import { badRequest, noStoreJson, unauthorized } from "@/lib/api";
import { createCaseSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/supabase/server";

export async function GET() {
  const { supabase, user } = await requireUser();
  if (!user) return unauthorized();

  const { data, error } = await supabase
    .from("damage_cases")
    .select(
      "id, public_code, property_type, state, municipality, sector, affected_people, damage_date, status, sync_status, sync_version, created_at, updated_at, finalized_at",
    )
    .order("updated_at", { ascending: false });

  if (error) return noStoreJson({ error: "cases_fetch_failed" }, { status: 500 });

  return noStoreJson({ cases: data });
}

export async function POST(request: Request) {
  const { supabase, user } = await requireUser();
  if (!user) return unauthorized();

  try {
    const input = createCaseSchema.parse(await request.json());

    const { data: damageCase, error: caseError } = await supabase
      .from("damage_cases")
      .insert({
        id: input.id,
        owner_id: user.id,
        property_type: input.propertyType,
        state: input.state,
        municipality: input.municipality,
        sector: input.sector ?? null,
        exact_address: input.exactAddress ?? null,
        affected_people: input.affectedPeople,
        damage_date: input.damageDate ?? null,
        sync_status: "pending",
      })
      .select("id, public_code, status, sync_status, sync_version, created_at")
      .single();

    if (caseError || !damageCase) {
      return noStoreJson({ error: "case_create_failed" }, { status: 500 });
    }

    if (input.damageItems.length > 0) {
      const { error } = await supabase.from("damage_items").insert(
        input.damageItems.map((item) => ({
          case_id: damageCase.id,
          category: item.category,
          declared_severity: item.declaredSeverity,
          description: item.description,
          observations: item.observations ?? null,
        })),
      );
      if (error) return noStoreJson({ error: "damage_items_create_failed" }, { status: 500 });
    }

    if (input.needs.length > 0) {
      const { error } = await supabase.from("needs").insert(
        input.needs.map((need) => ({
          case_id: damageCase.id,
          category: need.category,
          declared_priority: need.declaredPriority,
          description: need.description,
          quantity: need.quantity ?? null,
        })),
      );
      if (error) return noStoreJson({ error: "needs_create_failed" }, { status: 500 });
    }

    if (input.evidenceFiles.length > 0) {
      const { error } = await supabase.from("evidence_files").insert(
        input.evidenceFiles.map((file) => ({
          case_id: damageCase.id,
          damage_item_id: file.damageItemId ?? null,
          storage_path: file.storagePath,
          file_hash: file.fileHash ?? null,
          mime_type: file.mimeType,
          file_size: file.fileSize,
          description: file.description ?? null,
          captured_at: file.capturedAt ?? null,
          uploaded_at: file.uploadedAt ?? null,
        })),
      );
      if (error) return noStoreJson({ error: "evidence_create_failed" }, { status: 500 });
    }

    if (input.idempotencyKey) {
      await supabase.from("sync_outbox").insert({
        case_id: damageCase.id,
        owner_id: user.id,
        event_type: "case.created",
        destination: "internal",
        payload: { caseId: damageCase.id },
        idempotency_key: input.idempotencyKey,
      });
    }

    return noStoreJson({ case: damageCase }, { status: 201 });
  } catch (error) {
    return badRequest(error);
  }
}
