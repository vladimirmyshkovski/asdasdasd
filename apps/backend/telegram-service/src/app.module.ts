import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { config } from './common';
import { TelegramAppModule } from './app';
import { TelegramAuthModule } from './auth';
import { TelegramBotModule } from './bot';
import { TelegramChannelModule } from './channel';
import { TelegramPostModule } from './post';
import { AuditLogModule } from './audit-log';
import { AutoImportModule } from './autoimport';
import { OrganizationIdGuard } from './common/guards/organization-id.guard';
import { HealthController } from './health/health.controller';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import { PostHogModule } from '@kvads/posthog-module';
import { SentryModule } from '@kvads/sentry-module';
import { NovuModule } from '@kvads/novu-module';
import {
  ProxyClientModule,
  asocksConfig,
  iproyalConfig,
  redisConfig,
} from '@kvads/proxy-client-module';

const proxyConfig = config().proxy;
const useProxy = proxyConfig.enabled;
const hasProxyCreds = !!(proxyConfig.asocksApiKey || proxyConfig.iproyalApiKey);
const proxyModuleImports =
  useProxy || hasProxyCreds
    ? [ProxyClientModule.register([asocksConfig, iproyalConfig, redisConfig])]
    : [];

@Module({
  providers: [
    {
      provide: APP_GUARD,
      useClass: OrganizationIdGuard,
    },
  ],
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST ?? 'localhost',
        port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
      },
    }),
    PostHogModule.forRoot({
      apiKey: process.env.POSTHOG_API_KEY ?? '',
      host: process.env.POSTHOG_HOST ?? 'https://us.i.posthog.com',
    }),
    SentryModule.forRoot({}),
    NovuModule.forRoot({
      apiKey: process.env.NOVU_API_KEY ?? '',
    }),
    ...proxyModuleImports,
    TelegramAppModule,
    TelegramAuthModule,
    TelegramBotModule,
    TelegramChannelModule,
    TelegramPostModule,
    AuditLogModule,
    AutoImportModule,
  ],
  controllers: [HealthController],
  exports: [],
})
export class AppModule {}
