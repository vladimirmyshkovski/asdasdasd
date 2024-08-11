import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';
import { PublicationModule } from './publication';
import { PlanModule } from './plan/';
import { ContentModule } from './content/';
import { PublicationActionOrderModule } from './order';

@Module({
  imports: [
    ScheduleModule.forRoot(),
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
    PublicationModule,
    PlanModule,
    PublicationActionOrderModule,
    ContentModule,
  ],
})
export class AppModule {}
