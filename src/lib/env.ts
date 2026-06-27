import { z } from "zod";

const envSchema = z
  .object({
    NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
    DATA_MODE: z.enum(["mock", "supabase"]).default("mock"),
    NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
    SUPABASE_SECRET_KEY: z.string().optional(),
    DATABASE_URL: z.string().optional(),
    EXTERNAL_PUBLISHING_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    AI_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
  })
  .superRefine((env, ctx) => {
    if (env.DATA_MODE !== "supabase") return;

    for (const key of [
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ] as const) {
      if (!env[key]) {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: `${key} is required when DATA_MODE=supabase`,
        });
      }
    }
  });

export type AppEnv = z.infer<typeof envSchema>;

export function getEnv(): AppEnv {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    throw new Error(`Invalid environment: ${z.prettifyError(parsed.error)}`);
  }

  return parsed.data;
}

export function requireServerSecret(name: "SUPABASE_SECRET_KEY" | "DATABASE_URL") {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required for this server-side operation`);
  }
  return value;
}
