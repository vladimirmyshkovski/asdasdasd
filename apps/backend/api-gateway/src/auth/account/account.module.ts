import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { AUTH_SERVICE_CLIENT_OPTIONS } from '../../common/options';
import { AccountResolver } from './account.resolver';
import { AccountService } from './account.service';
import { AccountController } from './account.controller';

@Module({
  imports: [ClientsModule.register([AUTH_SERVICE_CLIENT_OPTIONS])],
  controllers: [AccountController],
  providers: [AccountResolver, AccountService, JwtService],
  exports: [AccountResolver, AccountService, AccountController],
})
export class AccountModule {}
