import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { config } from './common';
import { AuthModule } from './auth';
import { OrganizationModule } from './organization';
import { TeamModule } from './team';
import { MemberModule } from './member';
import { RoleModule } from './role';
import { InvitationModule } from './invitation';
import { ApikeyModule } from './apikey';
import { AuditLogModule } from './audit-log';
import { PlanProviderModule } from './common/planProvider';
import { SentryModule } from '@kvads/sentry-module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    SentryModule.forRoot({}),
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
  controllers: [HealthController],
})
export class AppModule {}
