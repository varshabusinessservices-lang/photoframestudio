import { validateEnv, z } from "@hpc/config";

const customerWebEnvSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z.string().url().default("http://localhost:4000"),
  NEXT_PUBLIC_CUSTOMER_APP_URL: z.string().url().default("http://localhost:3000"),
});

export const customerWebEnv = validateEnv(customerWebEnvSchema, process.env);

