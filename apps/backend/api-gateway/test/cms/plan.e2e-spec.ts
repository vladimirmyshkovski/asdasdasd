import request from 'supertest';
import { apiKeyAuth, uniqueId, uniqueUuid } from '../helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('CMS Plan (e2e)', () => {
  let planId: string;
  const channelId = uniqueUuid();

  describe('POST /plans/create', () => {
    it('creates a plan and returns 201', async () => {
      const response = await request(BASE_URL)
        .post('/plans/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          channelId,
          name: uniqueId('plan'),
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success');
      expect(response.body.success).toHaveProperty('id');
      planId = response.body.success.id;
    });
  });

  describe('GET /plans/:id', () => {
    it('retrieves a plan by id and returns 200', async () => {
      expect(planId).toBeDefined();

      const response = await request(BASE_URL)
        .get(`/plans/${planId}`)
        .set('X-API-KEY', apiKeyAuth());

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
      expect(response.body.success).toHaveProperty('name');
    });
  });
});
