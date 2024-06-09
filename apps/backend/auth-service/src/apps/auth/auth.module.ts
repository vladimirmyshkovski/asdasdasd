import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AuthDatabaseProvider } from '../../providers/db.provider';
import { EdgeDBModule } from 'modules/edgedb-module/dist';
import { edgedbClient as client } from '../../clients';

@Module({
  imports: [EdgeDBModule.register(client)],
  controllers: [AuthController],
  providers: [AuthDatabaseProvider, AuthService],
  exports: [AuthService],
})
export class AuthModule {}
