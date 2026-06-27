import { badRequest, noStoreJson, unauthorized } from "@/lib/api";
import { uuidSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/supabase/server";

type Context = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: Context) {
  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) return badRequest(parsedId.error);

  const { supabase, user } = await requireUser();
  if (!user) return unauthorized();

  const { data, error } = await supabase
    .from("damage_cases")
    .update({
      status: "finalized",
      sync_status: "synced",
      finalized_at: new Date().toISOString(),
    })
    .eq("id", parsedId.data)
    .select("id, public_code, status, sync_status, finalized_at")
    .single();

  if (error) return noStoreJson({ error: "case_finalize_failed" }, { status: 500 });

  return noStoreJson({ case: data });
}
