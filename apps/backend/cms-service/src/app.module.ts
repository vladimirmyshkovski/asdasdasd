import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { PublicationModule } from './publication';
import { PostModule } from './post';
import { PlanModule } from './plan/';
import { ContentModule } from './content/';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PublicationModule,
    PlanModule,
    PostModule,
    ContentModule,
  ],
})
export class AppModule {}
