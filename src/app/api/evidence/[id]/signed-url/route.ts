import { badRequest, noStoreJson, unauthorized } from "@/lib/api";
import { uuidSchema } from "@/lib/schemas";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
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

  const { data: evidence, error } = await supabase
    .from("evidence_files")
    .select("id, storage_path, damage_cases!inner(owner_id)")
    .eq("id", parsedId.data)
    .single();

  if (error || !evidence) {
    return noStoreJson({ error: "evidence_not_found" }, { status: 404 });
  }

  const admin = createAdminSupabaseClient();
  const { data, error: signedUrlError } = await admin.storage
    .from("private-evidence")
    .createSignedUrl(String(evidence.storage_path), 120);

  if (signedUrlError || !data) {
    return noStoreJson({ error: "signed_url_failed" }, { status: 500 });
  }

  return noStoreJson({ signedUrl: data.signedUrl, expiresIn: 120 });
}
