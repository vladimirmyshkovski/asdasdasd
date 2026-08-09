import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Public } from '@auth';
import * as crypto from 'crypto';
import { InvoiceGrpcService } from './invoice.client';

/**
 * NowPaymentsWebhookController — receives crypto payment callbacks from
 * NowPayments. Public endpoint (no JWT, no API key — NowPayments cannot
 * authenticate), protected by HMAC-SHA512 signature on the raw request
 * body. T1-2 audit fix.
 *
 * Security properties:
 * - `@Public()` bypasses `ApiKeyGuard` (no creds from NowPayments).
 * - `@Throttle({ default: { limit: 100, ttl: 60_000 } })` — 100 req/min/IP,
 *   protects against DoS while leaving headroom for legitimate retries.
 * - HMAC verification uses `crypto.timingSafeEqual` (constant-time) and
 *   validates length-mismatch early.
 * - 401 on missing/invalid signature — webhook is dropped, never
 *   forwarded to billing-service.
 * - Throttle runs BEFORE the signature check so unauthenticated traffic
 *   is rate-limited (cost-based DoS protection).
 */
@Controller('api/billing/nowpayments')
@Public()
export class NowPaymentsWebhookController {
  private readonly logger = new Logger(NowPaymentsWebhookController.name);

  constructor(private readonly invoiceClient: InvoiceGrpcService) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 100, ttl: 60_000 } })
  async handleWebhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('x-nowpayments-signature') signature: string | undefined,
    @Body() body: unknown,
  ): Promise<{ received: boolean }> {
    if (!this.verifyWebhookSignature(req.rawBody, signature)) {
      this.logger.warn(
        `Rejected NowPayments webhook: missing or invalid signature`,
      );
      throw new UnauthorizedException('Invalid webhook signature');
    }

    this.logger.log(`NowPayments webhook received: ${JSON.stringify(body)}`);

    const payload = body as {
      invoice_id?: string;
      payment_status?: string;
      payment_id?: string;
      pay_address?: string;
      pay_amount?: number;
      pay_currency?: string;
      actually_paid?: number;
      order_id?: string;
    };

    await this.invoiceClient.processNowPaymentsWebhook({
      invoiceId: payload.invoice_id ?? '',
      paymentStatus: payload.payment_status ?? '',
      paymentId: payload.payment_id ?? '',
      payAddress: payload.pay_address,
      payAmount: payload.pay_amount,
      payCurrency: payload.pay_currency,
      actuallyPaid: payload.actually_paid,
      orderId: payload.order_id,
    });

    return { received: true };
  }

  private verifyWebhookSignature(
    rawBody: Buffer | undefined,
    signature: string | undefined,
  ): boolean {
    const secret = process.env.NOWPAYMENTS_WEBHOOK_SECRET;
    if (!rawBody || !signature || !secret) {
      return false;
    }

    const expectedHex = crypto
      .createHmac('sha512', secret)
      .update(rawBody)
      .digest('hex');

    let sigBuffer: Buffer;
    let expBuffer: Buffer;
    try {
      sigBuffer = Buffer.from(signature, 'hex');
      expBuffer = Buffer.from(expectedHex, 'hex');
    } catch {
      return false;
    }

    if (sigBuffer.length !== expBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(sigBuffer, expBuffer);
  }
}
