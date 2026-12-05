import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { json } from 'express';
import * as crypto from 'crypto';
import request from 'supertest';
import { NowPaymentsWebhookController } from '../../src/billing/nowpayments-webhook.controller';
import { InvoiceGrpcService } from '../../src/billing/invoice.client';

const SECRET = 'test-nowpayments-secret';
const ALLOWED_IP = '51.89.194.21';
const SIGNATURE_HEADER = 'x-nowpayments-sig';

interface WebhookPayload {
  [key: string]: unknown;
}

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

function sign(payload: WebhookPayload): string {
  return crypto
    .createHmac('sha512', SECRET)
    .update(stableStringify(payload))
    .digest('hex');
}

describe('NowPayments webhook (e2e)', () => {
  let app: INestApplication;
  let processWebhook: jest.Mock;

  const payload: WebhookPayload = {
    payment_id: 123456789,
    invoice_id: 'invoice-1',
    payment_status: 'finished',
    pay_address: 'bc1qexample',
    pay_amount: 1.5,
    actually_paid: 1.5,
    pay_currency: 'btc',
    order_id: 'order-1',
    price_amount: 1,
    price_currency: 'usd',
    outcome_amount: 1.4,
    outcome_currency: 'btc',
    fee: {
      currency: 'btc',
      depositFee: 0.1,
      withdrawalFee: 0,
      serviceFee: 0,
    },
  };

  beforeAll(async () => {
    processWebhook = jest.fn().mockResolvedValue(undefined);

    const moduleRef = await Test.createTestingModule({
      controllers: [NowPaymentsWebhookController],
      providers: [
        {
          provide: InvoiceGrpcService,
          useValue: { processNowPaymentsWebhook: processWebhook },
        },
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => {
              if (key === 'billing.nowpaymentsWebhookSecret') return SECRET;
              if (key === 'billing.nowpaymentsAllowedIps') {
                return [ALLOWED_IP, '127.0.0.1', '::1'];
              }
              return undefined;
            },
          },
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication({ bodyParser: false });
    app.use(
      json({
        verify: (req, _res, buf) => {
          (req as unknown as { rawBody: Buffer }).rawBody = Buffer.from(buf);
        },
      }),
    );
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    processWebhook.mockClear();
  });

  it('accepts a valid signature from an allowed IP and forwards the payload', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/billing/nowpayments/webhook')
      .set('X-Forwarded-For', ALLOWED_IP)
      .set(SIGNATURE_HEADER, sign(payload))
      .send(payload);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ received: true });
    expect(processWebhook).toHaveBeenCalledWith({
      invoiceId: 'invoice-1',
      paymentStatus: 'finished',
      paymentId: '123456789',
      payAddress: 'bc1qexample',
      payAmount: 1.5,
      payCurrency: 'btc',
      actuallyPaid: 1.5,
      orderId: 'order-1',
    });
  });

  it('rejects a missing signature with 401', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/billing/nowpayments/webhook')
      .set('X-Forwarded-For', ALLOWED_IP)
      .send(payload);

    expect(response.status).toBe(401);
    expect(processWebhook).not.toHaveBeenCalled();
  });

  it('rejects an invalid signature with 401', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/billing/nowpayments/webhook')
      .set('X-Forwarded-For', ALLOWED_IP)
      .set(SIGNATURE_HEADER, '00'.repeat(64))
      .send(payload);

    expect(response.status).toBe(401);
    expect(processWebhook).not.toHaveBeenCalled();
  });

  it('rejects a valid signature from a disallowed IP with 403', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/billing/nowpayments/webhook')
      .set('X-Forwarded-For', '203.0.113.7')
      .set(SIGNATURE_HEADER, sign(payload))
      .send(payload);

    expect(response.status).toBe(403);
    expect(processWebhook).not.toHaveBeenCalled();
  });

  it('rejects a payload without payment_status with 400', async () => {
    const { payment_status: _ignored, ...invalid } = payload;
    const response = await request(app.getHttpServer())
      .post('/api/billing/nowpayments/webhook')
      .set('X-Forwarded-For', ALLOWED_IP)
      .set(SIGNATURE_HEADER, sign(invalid))
      .send(invalid);

    expect(response.status).toBe(400);
    expect(processWebhook).not.toHaveBeenCalled();
  });

  it('accepts the signature regardless of request key order (canonical JSON)', async () => {
    const reordered = Object.fromEntries(
      Object.entries(payload).reverse(),
    ) as WebhookPayload;
    const response = await request(app.getHttpServer())
      .post('/api/billing/nowpayments/webhook')
      .set('X-Forwarded-For', ALLOWED_IP)
      .set(SIGNATURE_HEADER, sign(payload))
      .send(reordered);

    expect(response.status).toBe(200);
    expect(processWebhook).toHaveBeenCalledTimes(1);
  });

  it('accepts the legacy x-nowpayments-signature header', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/billing/nowpayments/webhook')
      .set('X-Forwarded-For', ALLOWED_IP)
      .set('x-nowpayments-signature', sign(payload))
      .send(payload);

    expect(response.status).toBe(200);
    expect(processWebhook).toHaveBeenCalledTimes(1);
  });
});
