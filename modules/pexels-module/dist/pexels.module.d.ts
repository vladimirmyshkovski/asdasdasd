import { DynamicModule } from '@nestjs/common';
import { ConfigFactory } from '@nestjs/config';
import type { PexelsModuleConfig } from './config/configuration';
export declare class PexelsModule {
    static register(configuration: ConfigFactory<PexelsModuleConfig>): DynamicModule;
}
