import { Module } from '@nestjs/common';
import { ContentModule } from './content';
import { PlanModule } from './plan';
import { PublicationModule } from './publication';
import { PublicationActionOrderModule } from './order';

@Module({
  imports: [
    ContentModule,
    PlanModule,
    PublicationModule,
    PublicationActionOrderModule,
  ],
})
export class CmsModule {}
