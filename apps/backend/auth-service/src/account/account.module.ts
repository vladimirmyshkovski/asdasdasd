import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { AccountController } from './account.controller';
import { AccountService } from './account.service';
import { AccountDatabaseProvider } from './db.provider';

@Module({
  imports: [GelModule.register(client)],
  controllers: [AccountController],
  providers: [AccountService, AccountDatabaseProvider],
  exports: [AccountService],
})
export class AccountModule {}
