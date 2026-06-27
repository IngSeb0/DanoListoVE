import { badRequest, noStoreJson } from "@/lib/api";
import { publicCodeSchema } from "@/lib/schemas";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type Context = {
  params: Promise<{ codigo: string }>;
};

export async function GET(_request: Request, context: Context) {
  const { codigo } = await context.params;
  const parsedCode = publicCodeSchema.safeParse(codigo);
  if (!parsedCode.success) return badRequest(parsedCode.error);

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("get_public_case_verification", {
    p_public_code: parsedCode.data,
  });

  if (error) return noStoreJson({ error: "verification_failed" }, { status: 500 });

  return noStoreJson({ result: data[0] ?? null });
}
