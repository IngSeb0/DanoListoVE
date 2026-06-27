import { createClient } from "@supabase/supabase-js";
import { getEnv, requireServerSecret } from "@/lib/env";

export function createAdminSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error("Supabase admin client cannot be used in the browser");
  }

  const env = getEnv();
  const secretKey = requireServerSecret("SUPABASE_SECRET_KEY");

  if (!env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is required");
  }

  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
