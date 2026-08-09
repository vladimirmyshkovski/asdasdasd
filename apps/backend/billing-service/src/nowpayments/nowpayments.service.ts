import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import axios from 'axios';
import { config } from '../common/configs/config';

@Injectable()
export class NowPaymentsService {
  private readonly logger = new Logger(NowPaymentsService.name);
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly webhookSecret: string;

  constructor() {
    // config is validated at module load — if NOWPAYMENTS_API_KEY is missing,
    // the service throws on import before this constructor runs. No silent
    // mock fallback (T1-6 fix).
    this.apiKey = config.nowPayments.apiKey;
    this.baseUrl = config.nowPayments.baseUrl;
    this.webhookSecret = config.nowPayments.webhookSecret;
  }

  async createPaymentInvoice(params: {
    amount: number;
    currency: string;
    orderId?: string;
    description?: string;
  }) {
    const response = await axios.post(
      `${this.baseUrl}/invoice`,
      {
        price_amount: params.amount,
        price_currency: params.currency.toLowerCase(),
        order_id: params.orderId,
        order_description: params.description,
      },
      {
        headers: {
          'x-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
      },
    );

    return response.data;
  }

  async getPaymentStatus(invoiceId: string) {
    const response = await axios.get(`${this.baseUrl}/invoice/${invoiceId}`, {
      headers: { 'x-api-key': this.apiKey },
    });

    return response.data;
  }

  /**
   * Verify the HMAC-SHA512 signature NowPayments attaches to webhook payloads.
   *
   * NowPayments computes `HMAC-SHA512(payload, IPN_SECRET)` and sends the hex
   * digest in the `x-nowpayments-signature` header. Receivers must recompute the
   * HMAC over the **raw** request body (before JSON parsing) and compare.
   *
   * Returns false on any failure: missing signature, invalid hex, length
   * mismatch, or constant-time digest comparison failure. Never throws.
   *
   * Uses `crypto.timingSafeEqual` to prevent timing attacks.
   *
   * T1-3 audit fix — replaces the previous stub `return true`.
   */
  verifyWebhookSignature(payload: string, signature: string): boolean {
    if (!signature || !this.webhookSecret) {
      return false;
    }

    const expectedHex = crypto
      .createHmac('sha512', this.webhookSecret)
      .update(payload, 'utf8')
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
