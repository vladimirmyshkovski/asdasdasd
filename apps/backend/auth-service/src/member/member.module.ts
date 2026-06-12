import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { MemberService } from './member.service';
import { MemberDatabaseProvider } from './db.provider';
import { MemberController } from './member.controller';

@Module({
  imports: [GelModule.register(client)],
  controllers: [MemberController],
  providers: [MemberService, MemberDatabaseProvider],
  exports: [MemberService],
})
export class MemberModule {}
