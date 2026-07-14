import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { validateWorkerEnv } from "./config/env.validation";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateWorkerEnv,
    }),
  ],
})
export class AppModule {}

