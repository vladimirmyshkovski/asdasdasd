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
    AuthModule,
    OrganizationModule,
    TeamModule,
    MemberModule,
    RoleModule,
    InvitationModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheInterceptor,
    },
  ],
})
export class AppModule {}
