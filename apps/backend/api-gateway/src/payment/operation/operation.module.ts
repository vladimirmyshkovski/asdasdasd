import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { PAYMENT_OPERATION_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { AuthModule } from '@auth';
import { PaymentOperationService } from './operation.service';
import { PaymentOperationResolver } from './operation.resolver';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([PAYMENT_OPERATION_SERVICE_CLIENT_OPTIONS]),
  ],
  providers: [PaymentOperationResolver, PaymentOperationService],
  exports: [],
})
export class PaymentOperationModule {}
