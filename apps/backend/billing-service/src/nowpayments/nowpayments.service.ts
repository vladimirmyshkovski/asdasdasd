import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { config } from '../common/configs/config';

@Injectable()
export class NowPaymentsService {
  private readonly logger = new Logger(NowPaymentsService.name);
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor() {
    // config is validated at module load — if NOWPAYMENTS_API_KEY is missing,
    // the service throws on import before this constructor runs. No silent
    // mock fallback (T1-6 fix).
    this.apiKey = config.nowPayments.apiKey;
    this.baseUrl = config.nowPayments.baseUrl;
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

  verifyWebhookSignature(_payload: string, _signature: string): boolean {
    // TODO: implement HMAC verification using NOWPAYMENTS_WEBHOOK_SECRET
    // Tracked in #139 (T1-3 follow-up sub-PR).
    return true;
  }
}
