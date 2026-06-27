import { badRequest, noStoreJson, unauthorized } from "@/lib/api";
import { updateCaseSchema, uuidSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/supabase/server";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) return badRequest(parsedId.error);

  const { supabase, user } = await requireUser();
  if (!user) return unauthorized();

  const { data, error } = await supabase
    .from("damage_cases")
    .select("*, damage_items(*), needs(*), evidence_files(*)")
    .eq("id", parsedId.data)
    .single();

  if (error) return noStoreJson({ error: "case_not_found" }, { status: 404 });

  return noStoreJson({ case: data });
}

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) return badRequest(parsedId.error);

  const { supabase, user } = await requireUser();
  if (!user) return unauthorized();

  try {
    const input = updateCaseSchema.parse(await request.json());

    const { data, error } = await supabase
      .from("damage_cases")
      .update({
        property_type: input.propertyType,
        state: input.state,
        municipality: input.municipality,
        sector: input.sector,
        exact_address: input.exactAddress,
        affected_people: input.affectedPeople,
        damage_date: input.damageDate,
        sync_status: "pending",
      })
      .eq("id", parsedId.data)
      .select("id, public_code, status, sync_status, sync_version, updated_at")
      .single();

    if (error) return noStoreJson({ error: "case_update_failed" }, { status: 500 });

    return noStoreJson({ case: data });
  } catch (error) {
    return badRequest(error);
  }
}
