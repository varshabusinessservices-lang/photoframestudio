export type ServiceName = "api" | "worker" | "customer-web" | "admin-web";

export interface HealthCheckResponse {
  status: "ok";
  service: ServiceName;
  timestamp: string;
  uptimeSeconds: number;
}

