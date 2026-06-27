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
    .from("deletion_requests")
    .insert({
      case_id: parsedId.data,
      owner_id: user.id,
      status: "pending",
    })
    .select("id, case_id, status, requested_at")
    .single();

  if (error) {
    return noStoreJson({ error: "deletion_request_failed" }, { status: 500 });
  }

  return noStoreJson({ deletionRequest: data }, { status: 201 });
}
