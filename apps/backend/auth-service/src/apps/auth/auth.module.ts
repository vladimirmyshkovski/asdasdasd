import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AuthDatabaseProvider } from '../../providers/db.provider';
import { GelModule } from '@kvads/gel-module';
import { gelClient as client } from '../../clients';

@Module({
  imports: [GelModule.register(client)],
  controllers: [AuthController],
  providers: [AuthDatabaseProvider, AuthService],
  exports: [AuthService],
})
export class AuthModule {}
