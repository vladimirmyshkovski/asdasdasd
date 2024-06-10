import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { getGRPCOptions } from '../common';
import { AUTH_SERVICE_NAME } from '../auth/auth.pb';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: AUTH_SERVICE_NAME,
        transport: Transport.GRPC,
        options: getGRPCOptions(AUTH_SERVICE_NAME, '../../../proto/auth'),
      },
    ]),
  ],
  providers: [AuthService, JwtService],
  exports: [AuthService, JwtService],
})
export class AuthModule {}
