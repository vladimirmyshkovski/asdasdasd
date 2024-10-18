import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { AUTH_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [ClientsModule.register([AUTH_SERVICE_CLIENT_OPTIONS])],
  providers: [AuthService, JwtService],
  exports: [AuthService, JwtService],
})
export class AuthModule {}
