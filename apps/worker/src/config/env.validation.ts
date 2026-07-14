import { nodeEnvSchema, validateEnv, z } from "@hpc/config";

export const workerEnvSchema = z.object({
  NODE_ENV: nodeEnvSchema.default("development"),
  WORKER_CONCURRENCY: z.coerce.number().int().positive().default(1),
  DATABASE_URL: z.string().min(1).optional(),
});

export type WorkerEnv = z.infer<typeof workerEnvSchema>;

export function validateWorkerEnv(config: Record<string, unknown>): WorkerEnv {
  return validateEnv(workerEnvSchema, config);
}

