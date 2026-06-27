import { noStoreJson } from "@/lib/api";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("anonymous_statistics", {});

  if (error) {
    return noStoreJson({ error: "statistics_fetch_failed" }, { status: 500 });
  }

  return noStoreJson({ statistics: data });
}
