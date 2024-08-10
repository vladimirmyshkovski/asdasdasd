import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { edgedbClient as client } from '../common';
import { PublicationActionOrderDatabaseProvider } from './provider';

@Module({
  imports: [
    EdgeDBModule.register(client),
    ScheduleModule.forRoot(),
    BullModule.registerQueue({
      name: 'cms:publication',
    }),
  ],
  controllers: [],
  providers: [PublicationActionOrderDatabaseProvider],
  exports: [],
})
export class PublicationModule {}
