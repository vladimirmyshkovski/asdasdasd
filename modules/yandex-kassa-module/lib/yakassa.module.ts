import { HttpService } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { YaKassaService } from "./yakassa.service";

@Module({
  providers: [YaKassaService, ConfigService, HttpService],
  exports: [YaKassaService],
})
export class YaKassaModule {}
