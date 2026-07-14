import { nodeEnvSchema, validateEnv, z } from "@hpc/config";

export const apiEnvSchema = z.object({
  NODE_ENV: nodeEnvSchema.default("development"),
  API_HOST: z.string().default("0.0.0.0"),
  API_PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1).optional(),
});

export type ApiEnv = z.infer<typeof apiEnvSchema>;

export function validateApiEnv(config: Record<string, unknown>): ApiEnv {
  return validateEnv(apiEnvSchema, config);
}

