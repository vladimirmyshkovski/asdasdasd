import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { ApikeyDatabaseProvider } from './db.provider';
import { ApikeyController } from './apikey.controller';
import { ApikeyService } from './apikey.service';

@Module({
  imports: [GelModule.register(client)],
  controllers: [ApikeyController],
  providers: [ApikeyDatabaseProvider, ApikeyService],
  exports: [ApikeyService],
})
export class ApikeyModule {}
