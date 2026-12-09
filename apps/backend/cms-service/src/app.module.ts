import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PublicationModule } from './publication';
import { PlanModule } from './plan/';
import { ContentModule } from './content/';
import { PublicationActionOrderModule } from './order';
import { LifecycleModule } from './lifecycle';
import { AuditLogModule } from './audit-log';
import { PostHogModule } from '@kvads/posthog-module';
import { SentryModule } from '@kvads/sentry-module';
import { NovuModule } from '@kvads/novu-module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot({
      // Use '.' as namespace delimiter (default). Wildcard '*' matches any
      // event name; wildcard 'prefix.*' matches all events with that prefix.
      wildcard: true,
      delimiter: '.',
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const host =
          configService.get('QUEUE_HOST') || configService.get('REDIS_HOST');
        const port =
          configService.get('QUEUE_PORT') || configService.get('REDIS_PORT');
        return {
          redis: { host, port },
        };
      },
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
    PublicationModule,
    PlanModule,
    PublicationActionOrderModule,
    ContentModule,
    LifecycleModule,
    AuditLogModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
