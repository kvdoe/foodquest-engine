import { z } from "zod";

/**
 * Typed, validated environment. Secrets (like PLACES_API_KEY) are read here and
 * never hard-coded; the loader fails fast with a readable message on bad input.
 */
const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  PROVIDER: z.enum(["memory", "overpass"]).default("memory"),
  OVERPASS_URL: z.string().url().default("https://overpass-api.de/api/interpreter"),
  PLACES_API_KEY: z.string().min(1).optional(),
});

export type Env = z.infer<typeof EnvSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  return parsed.data;
}
