import { z } from "zod";

export { z };

export const nodeEnvSchema = z.enum(["development", "test", "staging", "production"]);

export function validateEnv<TSchema extends z.ZodType>(
  schema: TSchema,
  source: Record<string, unknown>,
): z.infer<TSchema> {
  const parsed = schema.safeParse(source);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");

    throw new Error(`Invalid environment configuration: ${formatted}`);
  }

  return parsed.data;
}

