import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule, CacheInterceptor } from '@nestjs/cache-manager';
import { config } from './common';
import { redisStore as store } from 'cache-manager-redis-yet';
import { AuthModule } from './auth';
import { OrganizationModule } from './organization';
import { TeamModule } from './team';
import { MemberModule } from './member';
import { RoleModule } from './role';
import { InvitationModule } from './invitation';
import { ApikeyModule } from './apikey';
import { AuditLogModule } from './audit-log';
import { PlanProviderModule } from './common/planProvider';
import { PostHogModule } from '@kvads/posthog-module';
import { SentryModule } from '@kvads/sentry-module';
import { NovuModule } from '@kvads/novu-module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        store,
        host: configService.get('REDIS_HOST', 'localhost'),
        port: configService.get('REDIS_PORT', 6379),
        isGlobal: true,
      }),
      inject: [ConfigService],
    }),
    PostHogModule.forRoot({
      apiKey: process.env.POSTHOG_API_KEY ?? '',
      host: process.env.POSTHOG_HOST ?? 'https://us.i.posthog.com',
    }),
    SentryModule.forRoot({}),
    NovuModule.forRoot({
      apiKey: process.env.NOVU_API_KEY ?? '',
    }),
    AuthModule,
    OrganizationModule,
    TeamModule,
    MemberModule,
    RoleModule,
    InvitationModule,
    ApikeyModule,
    AuditLogModule,
    PlanProviderModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheInterceptor,
    },
  ],
})
export class AppModule {}
