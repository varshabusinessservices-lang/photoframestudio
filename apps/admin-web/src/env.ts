import { validateEnv, z } from "@hpc/config";

const adminWebEnvSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z.string().url().default("http://localhost:4000"),
  NEXT_PUBLIC_ADMIN_APP_URL: z.string().url().default("http://localhost:3001"),
});

export const adminWebEnv = validateEnv(adminWebEnvSchema, process.env);

