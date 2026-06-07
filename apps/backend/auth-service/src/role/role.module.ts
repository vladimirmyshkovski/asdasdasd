import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { RoleService } from './role.service';
import { RoleDatabaseProvider } from './db.provider';

@Module({
  imports: [GelModule.register(client)],
  providers: [RoleService, RoleDatabaseProvider],
  exports: [RoleService],
})
export class RoleModule {}
