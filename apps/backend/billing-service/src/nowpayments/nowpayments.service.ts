import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class NowPaymentsService {
  private readonly logger = new Logger(NowPaymentsService.name);
  private readonly apiKey: string;
  private readonly baseUrl = 'https://api.nowpayments.io/v1';

  constructor() {
    this.apiKey = process.env.NOWPAYMENTS_API_KEY || '';
  }

  async createPaymentInvoice(params: {
    amount: number;
    currency: string;
    orderId?: string;
    description?: string;
  }) {
    if (!this.apiKey) {
      this.logger.warn('NOWPAYMENTS_API_KEY not set, returning mock invoice');
      return {
        id: `mock_${Date.now()}`,
        payment_url: 'https://nowpayments.io/mock',
        amount: params.amount,
        currency: params.currency,
      };
    }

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
    if (!this.apiKey) {
      return { status: 'mock_status', invoice_id: invoiceId };
    }

    const response = await axios.get(`${this.baseUrl}/invoice/${invoiceId}`, {
      headers: { 'x-api-key': this.apiKey },
    });

    return response.data;
  }

  verifyWebhookSignature(_payload: string, _signature: string): boolean {
    // TODO: implement HMAC verification using NOWPAYMENTS_WEBHOOK_SECRET
    return true;
  }
}
