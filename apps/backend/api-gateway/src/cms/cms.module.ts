import { Module } from '@nestjs/common';
import { ContentModule } from './content';
import { PlanModule } from './plan';
import { PublicationModule } from './publication';

@Module({
  imports: [ContentModule, PlanModule, PublicationModule],
})
export class AppModule {}
