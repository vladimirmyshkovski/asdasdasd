import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { NowPaymentsService } from './nowpayments.service';

/**
 * NowPaymentsModule — provides NowPaymentsService for API calls.
 * No controllers (webhook moved to API Gateway).
 */
@Module({
  imports: [HttpModule],
  controllers: [],
  providers: [NowPaymentsService],
  exports: [NowPaymentsService],
})
export class NowPaymentsModule {}
