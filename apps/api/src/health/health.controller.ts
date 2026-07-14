import { Controller, Get } from "@nestjs/common";
import type { HealthCheckResponse } from "@hpc/types";

@Controller("health")
export class HealthController {
  @Get()
  check(): HealthCheckResponse {
    return {
      status: "ok",
      service: "api",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
    };
  }
}

