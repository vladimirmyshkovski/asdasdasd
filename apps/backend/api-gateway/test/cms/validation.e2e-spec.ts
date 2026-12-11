import request from 'supertest';
import { apiKeyAuth, uniqueId, uniqueUuid } from '../helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';
const ISO_START = '2026-07-05T10:00:00.000Z';
const ISO_END = '2026-07-12T10:00:00.000Z';

describe('CMS payload validation (e2e)', () => {
  let planId: string;
  let contentId: string;
  let publicationId: string;
  const channelId = uniqueUuid();

  beforeAll(async () => {
    const planResponse = await request(BASE_URL)
      .post('/plans/create')
      .set('X-API-KEY', apiKeyAuth())
      .send({ channelId, name: uniqueId('validation-plan') });
    expect(planResponse.status).toBe(201);
    planId = planResponse.body.success?.id;

    const contentResponse = await request(BASE_URL)
      .post('/cms/content')
      .set('X-API-KEY', apiKeyAuth())
      .send({
        raw: JSON.stringify({
          prevId: null,
          files: [
            {
              text: uniqueId('validation-content-text'),
              url: 'https://example.com/validation',
            },
          ],
        }),
      });
    expect(contentResponse.status).toBe(201);
    contentId = contentResponse.body.success?.id;

    const publicationResponse = await request(BASE_URL)
      .post('/cms/publications/create')
      .set('X-API-KEY', apiKeyAuth())
      .send({ planId, contentId, channelId });
    expect(publicationResponse.status).toBe(201);
    publicationId = publicationResponse.body.success?.id;
  });

  describe('plans', () => {
    it('returns 400 for a malformed startDate', async () => {
      const response = await request(BASE_URL)
        .post('/plans/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({ channelId, name: uniqueId('bad-plan'), startDate: 'not-a-date' });

      expect(response.status).toBe(400);
    });

    it('returns 400 for a malformed endDate on update', async () => {
      const response = await request(BASE_URL)
        .patch(`/plans/${planId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({ endDate: 'not-a-date' });

      expect(response.status).toBe(400);
    });
  });

  describe('publications', () => {
    it('returns 400 for an unknown status', async () => {
      const response = await request(BASE_URL)
        .post('/cms/publications/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({ planId, contentId, channelId, status: 'Bogus' });

      expect(response.status).toBe(400);
    });

    it('returns 400 for a malformed startDate', async () => {
      const response = await request(BASE_URL)
        .post('/cms/publications/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({ planId, contentId, channelId, startDate: 'not-a-date' });

      expect(response.status).toBe(400);
    });

    it('returns 400 for a malformed date on update', async () => {
      const response = await request(BASE_URL)
        .patch(`/cms/publications/${publicationId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({
          id: publicationId,
          channelId,
          contentId,
          planId,
          postId: uniqueUuid(),
          status: 'Created',
          startDate: ISO_START,
          endDate: 'not-a-date',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('orders', () => {
    it('returns 400 for a malformed startDate', async () => {
      const response = await request(BASE_URL)
        .post('/cms/orders/joins')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          publicationId,
          count: 1,
          amountId: uniqueUuid(),
          paymentAmountValue: 100,
          paymentCurrencyId: uniqueUuid(),
          startDate: 'not-a-date',
          endDate: ISO_END,
        });

      expect(response.status).toBe(400);
    });
  });

  describe('valid payloads still pass validation', () => {
    it('creates a planned publication with ISO dates and a known status', async () => {
      const response = await request(BASE_URL)
        .post('/cms/publications/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          planId,
          contentId,
          channelId,
          status: 'Planned',
          startDate: ISO_START,
          endDate: ISO_END,
        });

      expect(response.status).toBe(201);
      expect(response.body.success?.id).toBeDefined();
    });
  });
});
