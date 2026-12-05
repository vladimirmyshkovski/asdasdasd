import {
  Body,
  Controller,
  ForbiddenException,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../auth/decorators/public.decorator';
import * as crypto from 'crypto';
import { InvoiceGrpcService } from './invoice.client';
import { NowPaymentsWebhookDto } from './dtos/nowpayments-webhook.dto';

/**
 * NowPaymentsWebhookController — receives crypto payment callbacks from
 * NowPayments. Public endpoint (no JWT, no API key — NowPayments cannot
 * authenticate), protected by:
 * - source-IP allowlist (official NowPayments notification IPs);
 * - HMAC-SHA512 signature on the canonical (key-sorted) JSON body;
 * - `@Throttle` to bound unauthenticated traffic.
 *
 * HMAC accepts both `x-nowpayments-sig` (current NowPayments header) and
 * the legacy `x-nowpayments-signature`. Verification tries the canonical
 * sorted body first (NowPayments signs `JSON.stringify(sortObject(body))`)
 * and falls back to the raw body for older clients that signed raw bytes.
 */
@Controller('api/billing/nowpayments')
@ApiTags('billing')
@Public()
export class NowPaymentsWebhookController {
  private readonly logger = new Logger(NowPaymentsWebhookController.name);

  constructor(
    private readonly invoiceClient: InvoiceGrpcService,
    private readonly config: ConfigService,
  ) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 100, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Receive a NowPayments IPN webhook',
    description:
      'Public endpoint authenticated by the NowPayments HMAC-SHA512 signature and a source-IP allowlist. Replays are deduplicated in billing-service.',
  })
  @ApiHeader({
    name: 'x-nowpayments-sig',
    description: 'HMAC-SHA512 hex digest of the key-sorted JSON body',
    required: true,
  })
  @ApiOkResponse({ description: 'Webhook accepted' })
  @ApiBadRequestResponse({ description: 'Invalid payload shape' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid signature' })
  @ApiForbiddenResponse({ description: 'Source IP is not allowlisted' })
  async handleWebhook(
    @Req() req: Request & { rawBody?: Buffer; ip?: string },
    @Headers('x-nowpayments-sig') signature: string | undefined,
    @Headers('x-nowpayments-signature') legacySignature: string | undefined,
    @Body() body: NowPaymentsWebhookDto,
  ): Promise<{ received: boolean }> {
    const clientIp = this.getClientIp(req);
    if (!this.isAllowedIp(clientIp)) {
      this.logger.warn(`Rejected NowPayments webhook from IP ${clientIp}`);
      throw new ForbiddenException('Webhook source IP is not allowed');
    }

    if (
      !this.verifyWebhookSignature(
        req.rawBody,
        body,
        signature ?? legacySignature,
      )
    ) {
      this.logger.warn(
        `Rejected NowPayments webhook from ${clientIp}: missing or invalid signature`,
      );
      throw new UnauthorizedException('Invalid webhook signature');
    }

    this.logger.log(
      `NowPayments webhook received: invoice=${body.invoice_id ?? ''} status=${body.payment_status}`,
    );

    await this.invoiceClient.processNowPaymentsWebhook({
      invoiceId: body.invoice_id ?? '',
      paymentStatus: body.payment_status,
      paymentId: body.payment_id ?? '',
      payAddress: body.pay_address,
      payAmount: body.pay_amount,
      payCurrency: body.pay_currency,
      actuallyPaid: body.actually_paid,
      orderId: body.order_id,
    });

    return { received: true };
  }

  private getClientIp(req: Request & { ip?: string }): string {
    const forwarded = req.headers?.['x-forwarded-for'];
    const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
    const first = raw?.split(',')[0]?.trim();
    return this.normalizeIp(first || req.ip || '');
  }

  private normalizeIp(ip: string): string {
    return ip.replace(/^::ffff:/, '').trim();
  }

  private isAllowedIp(ip: string): boolean {
    const allowed =
      this.config.get<string[]>('billing.nowpaymentsAllowedIps') ?? [];
    return ip.length > 0 && allowed.includes(ip);
  }

  private verifyWebhookSignature(
    rawBody: Buffer | undefined,
    body: NowPaymentsWebhookDto,
    signature: string | undefined,
  ): boolean {
    const secret =
      this.config.get<string>('billing.nowpaymentsWebhookSecret') ?? '';
    if (!signature || !secret) {
      return false;
    }

    const sig = signature.trim().toLowerCase();
    if (this.safeEqual(sig, this.hmac(secret, stableStringify(body)))) {
      return true;
    }

    if (rawBody) {
      try {
        const rawPayload: unknown = JSON.parse(rawBody.toString('utf8'));
        if (
          this.safeEqual(sig, this.hmac(secret, stableStringify(rawPayload)))
        ) {
          return true;
        }
      } catch {
        // Not valid JSON — fall through to the raw-bytes comparison.
      }
      return this.safeEqual(sig, this.hmac(secret, rawBody));
    }

    return false;
  }

  private hmac(secret: string, value: string | Buffer): string {
    return crypto.createHmac('sha512', secret).update(value).digest('hex');
  }

  private safeEqual(expectedHex: string, actualHex: string): boolean {
    let expected: Buffer;
    let actual: Buffer;
    try {
      expected = Buffer.from(expectedHex, 'hex');
      actual = Buffer.from(actualHex, 'hex');
    } catch {
      return false;
    }
    return (
      expected.length === actual.length &&
      crypto.timingSafeEqual(expected, actual)
    );
  }
}

/**
 * NowPayments signs a JSON body whose object keys are sorted recursively
 * (see their IPN docs). JSON.stringify of this function matches their
 * canonical form. Arrays keep their order.
 */
function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record).sort();
    return `{${keys
      .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value ?? null);
}
