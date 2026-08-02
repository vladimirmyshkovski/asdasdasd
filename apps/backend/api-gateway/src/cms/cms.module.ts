import { Module } from '@nestjs/common';
import { ContentModule } from './content';
import { PlanModule } from './plan';
import { PublicationModule } from './publication';
import { PublicationActionOrderModule } from './order';
import { GqlThrottlerGuard } from '../auth/guards/gql-throttler.guard';

@Module({
  imports: [
    ContentModule,
    PlanModule,
    PublicationModule,
    PublicationActionOrderModule,
  ],
  providers: [GqlThrottlerGuard],
})
export class CmsModule {}
