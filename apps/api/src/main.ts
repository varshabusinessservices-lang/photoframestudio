import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import type { ApiEnv } from "./config/env.validation";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });
  const config = app.get<ConfigService<ApiEnv, true>>(ConfigService);
  const host = config.get("API_HOST", { infer: true });
  const port = config.get("API_PORT", { infer: true });

  await app.listen(port, host);

  Logger.log(`API health check available at http://${host}:${port}/health`, "Bootstrap");
}

void bootstrap();

