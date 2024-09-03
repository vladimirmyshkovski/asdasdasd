import { Module } from '@nestjs/common';
import { ContentModule } from './content';
import { PlanModule } from './plan';
import { PublicationModule } from './publication';
import { PublicationActionOrderModule } from './order';
import { CurrencyModule } from './currency';

@Module({
  imports: [
    ContentModule,
    CurrencyModule,
    PlanModule,
    PublicationModule,
    PublicationActionOrderModule,
  ],
})
export class CmsModule {}
