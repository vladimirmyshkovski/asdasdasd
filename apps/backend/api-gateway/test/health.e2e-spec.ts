import request from 'supertest';
import { apiKeyAuth } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';
const telegramConfigured = Boolean(process.env.TELEGRAM_SERVICE_URL);

/**
 * Health endpoint coverage for TASKS/114 healthcheck indicators.
 * Tests api-gateway `/health`:
 * - Returns 200 OK with all expected indicator keys when stack is up
 * - Local test infra sets `AUTH_SERVICE_URL`, `CMS_SERVICE_URL` and
 *   `TELEGRAM_SERVICE_URL`; payment/billing stay skipped.
 * - CI e2e (infra/ci) does not set TELEGRAM, so telegram is skipped there.
 * - Read endpoints do NOT require auth (internal LB scrape)
 */
describe('CMS Health (e2e)', () => {
  it('GET /health returns 200 with all 5 indicators', async () => {
    const response = await request(BASE_URL).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('status', 'ok');
    expect(response.body.info).toHaveProperty('cms-service');
    expect(response.body.info).toHaveProperty('auth-service');
    expect(response.body.info).toHaveProperty('telegram-service');
    expect(response.body.info).toHaveProperty('payment-service');
    expect(response.body.info).toHaveProperty('billing-service');
  });

  it('cms-service indicator is "up" in test infra (CMS_SERVICE_URL=cms:4002)', async () => {
    const response = await request(BASE_URL).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.info['cms-service'].status).toBe('up');
    expect(response.body.info['cms-service'].host).toBe('cms');
    expect(response.body.info['cms-service'].port).toBe(4002);
  });

  it('auth-service indicator is "up" in test infra (AUTH_SERVICE_URL=auth:4001)', async () => {
    const response = await request(BASE_URL).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.info['auth-service'].status).toBe('up');
    expect(response.body.info['auth-service'].host).toBe('auth');
    expect(response.body.info['auth-service'].port).toBe(4001);
  });

  it(`telegram-service indicator is ${telegramConfigured ? '"up"' : 'skipped'} in test infra`, async () => {
    const response = await request(BASE_URL).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.info['telegram-service'].status).toBe('up');
    if (telegramConfigured) {
      expect(response.body.info['telegram-service'].host).toBe('telegram');
      expect(response.body.info['telegram-service'].port).toBe(4003);
      expect(response.body.info['telegram-service'].skipped).toBe(false);
    } else {
      expect(response.body.info['telegram-service'].skipped).toBe(true);
    }
  });

  it('payment-service indicator is skipped in test infra (no PAYMENT_SERVICE_URL)', async () => {
    const response = await request(BASE_URL).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.info['payment-service'].status).toBe('up');
    expect(response.body.info['payment-service'].skipped).toBe(true);
  });

  it('billing-service indicator is skipped in test infra (no BILLING_SERVICE_URL)', async () => {
    const response = await request(BASE_URL).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.info['billing-service'].status).toBe('up');
    expect(response.body.info['billing-service'].skipped).toBe(true);
  });

  it('GET /health requires no auth (no X-API-KEY sent)', async () => {
    const response = await request(BASE_URL).get('/health');
    expect(response.status).toBe(200);
  });

  it('does NOT throw when X-API-KEY is also sent (LB-style calls)', async () => {
    const response = await request(BASE_URL)
      .get('/health')
      .set('X-API-KEY', apiKeyAuth());
    expect(response.status).toBe(200);
  });
});
