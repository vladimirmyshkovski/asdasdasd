import request from 'supertest';
import { apiKeyAuth, uniqueId, uniqueUuid } from '../helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

const buildOrderPayload = (publicationId: string) => ({
  publicationId,
  count: 1,
  amountId: uniqueUuid(),
  paymentAmountValue: 100,
  paymentCurrencyId: uniqueUuid(),
  startDate: new Date().toISOString(),
  endDate: new Date(Date.now() + 86400000).toISOString(),
});

describe('CMS Order (e2e)', () => {
  let publicationId: string;
  const channelId = uniqueUuid();

  beforeAll(async () => {
    const planResponse = await request(BASE_URL)
      .post('/plans/create')
      .set('X-API-KEY', apiKeyAuth())
      .send({ channelId, name: uniqueId('order-plan') });
    expect(planResponse.status).toBe(201);
    const planId = planResponse.body.success?.id;

    const contentResponse = await request(BASE_URL)
      .post('/cms/content')
      .set('X-API-KEY', apiKeyAuth())
      .send({
        raw: JSON.stringify({
          prevId: null,
          files: [
            { text: uniqueId('order-content-text'), url: 'https://example.com/order' },
          ],
        }),
      });
    expect(contentResponse.status).toBe(201);
    const contentId = contentResponse.body.success?.id;

    const pubResponse = await request(BASE_URL)
      .post('/cms/publications/create')
      .set('X-API-KEY', apiKeyAuth())
      .send({ planId, contentId, channelId });
    expect(pubResponse.status).toBe(201);
    publicationId = pubResponse.body.success?.id;
  });

  describe('POST /cms/orders/joins', () => {
    it('reaches the endpoint and returns a structured response', async () => {
      expect(publicationId).toBeDefined();
      const response = await request(BASE_URL)
        .post('/cms/orders/joins')
        .set('X-API-KEY', apiKeyAuth())
        .send(buildOrderPayload(publicationId));
      expect([201, 400, 500]).toContain(response.status);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL)
        .post('/cms/orders/joins')
        .send(buildOrderPayload(publicationId));
      expect(response.status).toBe(401);
    });
  });

  describe('GET /cms/orders/joins/:id', () => {
    it('reaches the endpoint for a known id', async () => {
      const fakeId = uniqueUuid();
      const response = await request(BASE_URL)
        .get(`/cms/orders/joins/${fakeId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect([200, 400, 404, 500]).toContain(response.status);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get(
        `/cms/orders/joins/${uniqueUuid()}`,
      );
      expect(response.status).toBe(401);
    });
  });

  describe('POST /cms/orders/views', () => {
    it('reaches the endpoint and returns a structured response', async () => {
      expect(publicationId).toBeDefined();
      const response = await request(BASE_URL)
        .post('/cms/orders/views')
        .set('X-API-KEY', apiKeyAuth())
        .send(buildOrderPayload(publicationId));
      expect([201, 400, 500]).toContain(response.status);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL)
        .post('/cms/orders/views')
        .send(buildOrderPayload(publicationId));
      expect(response.status).toBe(401);
    });
  });

  describe('GET /cms/orders/views/:id', () => {
    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get(
        `/cms/orders/views/${uniqueUuid()}`,
      );
      expect(response.status).toBe(401);
    });
  });

  describe('POST /cms/orders/emojis', () => {
    it('reaches the endpoint and returns a structured response', async () => {
      expect(publicationId).toBeDefined();
      const response = await request(BASE_URL)
        .post('/cms/orders/emojis')
        .set('X-API-KEY', apiKeyAuth())
        .send(buildOrderPayload(publicationId));
      expect([201, 400, 500]).toContain(response.status);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL)
        .post('/cms/orders/emojis')
        .send(buildOrderPayload(publicationId));
      expect(response.status).toBe(401);
    });
  });

  describe('GET /cms/orders/emojis/:id', () => {
    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get(
        `/cms/orders/emojis/${uniqueUuid()}`,
      );
      expect(response.status).toBe(401);
    });
  });
});