import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../clients';
import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';
import { OrganizationDatabaseProvider } from './db.provider';

@Module({
  imports: [GelModule.register(client)],
  controllers: [OrganizationController],
  providers: [OrganizationService, OrganizationDatabaseProvider],
  exports: [OrganizationService],
})
export class OrganizationModule {}
