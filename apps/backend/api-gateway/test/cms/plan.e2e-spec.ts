import request from 'supertest';
import { apiKeyAuth, freshApiKeyWithoutPermissions, uniqueId, uniqueUuid } from '../helpers';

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

    it('returns 401 when X-API-KEY is missing', async () => {
      const response = await request(BASE_URL)
        .post('/plans/create')
        .send({ channelId, name: uniqueId('plan') });
      expect(response.status).toBe(401);
    });

    it('returns 401 when X-API-KEY is invalid', async () => {
      const response = await request(BASE_URL)
        .post('/plans/create')
        .set('X-API-KEY', 'kvads_invalid-key')
        .send({ channelId, name: uniqueId('plan') });
      expect(response.status).toBe(401);
    });

    it('returns 400 when channelId is missing', async () => {
      const response = await request(BASE_URL)
        .post('/plans/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({ name: uniqueId('plan') });
      expect(response.status).toBe(400);
    });

    it('returns 400 when name is missing', async () => {
      const response = await request(BASE_URL)
        .post('/plans/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({ channelId });
      expect(response.status).toBe(400);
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

    it('returns 404 for an unknown plan id', async () => {
      const response = await request(BASE_URL)
        .get(`/plans/${uniqueUuid()}`)
        .set('X-API-KEY', apiKeyAuth());
      expect([404, 500]).toContain(response.status);
    });

    it('returns 400 for a non-UUID plan id', async () => {
      const response = await request(BASE_URL)
        .get('/plans/not-a-uuid')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(400);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get(`/plans/${planId}`);
      expect(response.status).toBe(401);
    });
  });

  describe('GET /plans', () => {
    it('lists plans with default pagination and returns 200', async () => {
      const response = await request(BASE_URL)
        .get('/plans')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
      expect(Array.isArray(response.body.success.plans)).toBe(true);
    });

    it('accepts offset and limit query params', async () => {
      const response = await request(BASE_URL)
        .get('/plans?offset=0&limit=5')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.success.plans)).toBe(true);
    });

    it('returns 400 when offset is not a number', async () => {
      const response = await request(BASE_URL)
        .get('/plans?offset=abc')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(400);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get('/plans');
      expect(response.status).toBe(401);
    });
  });

  describe('PATCH /plans/:id', () => {
    it('updates a plan and returns 200', async () => {
      expect(planId).toBeDefined();
      const response = await request(BASE_URL)
        .patch(`/plans/${planId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({ name: uniqueId('plan-updated') });
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });

    it('returns 404 for an unknown plan id', async () => {
      const response = await request(BASE_URL)
        .patch(`/plans/${uniqueUuid()}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({ name: uniqueId('plan') });
      expect([404, 500]).toContain(response.status);
    });

    it('returns 400 for non-UUID plan id', async () => {
      const response = await request(BASE_URL)
        .patch('/plans/not-a-uuid')
        .set('X-API-KEY', apiKeyAuth())
        .send({ name: uniqueId('plan') });
      expect(response.status).toBe(400);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL)
        .patch(`/plans/${planId}`)
        .send({ name: uniqueId('plan') });
      expect(response.status).toBe(401);
    });
  });

  describe('DELETE /plans/:id', () => {
    it('soft-deletes a plan and returns 200', async () => {
      expect(planId).toBeDefined();
      const response = await request(BASE_URL)
        .delete(`/plans/${planId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).delete(`/plans/${planId}`);
      expect(response.status).toBe(401);
    });

    it('returns 400 for non-UUID plan id', async () => {
      const response = await request(BASE_URL)
        .delete('/plans/not-a-uuid')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(400);
    });
  });

  describe('POST /plans/:channel (legacy by-channel)', () => {
    it('returns plans scoped to the given channel', async () => {
      const response = await request(BASE_URL)
        .post(`/plans/${uniqueUuid()}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({});
      expect([200, 201]).toContain(response.status);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL)
        .post(`/plans/${uniqueUuid()}`)
        .send({});
      expect(response.status).toBe(401);
    });

    it('returns 400 for a non-UUID channel', async () => {
      const response = await request(BASE_URL)
        .post('/plans/not-a-uuid')
        .set('X-API-KEY', apiKeyAuth())
        .send({});
      expect(response.status).toBe(400);
    });
  });

  describe('Auth correlation header', () => {
    it('echoes x-request-id on the response', async () => {
      const response = await request(BASE_URL)
        .get('/plans')
        .set('X-API-KEY', apiKeyAuth())
        .set('x-request-id', 'test-correlation-123');
      expect(response.status).toBe(200);
      expect(response.headers['x-request-id']).toBe('test-correlation-123');
    });

    it('mints a uuid x-request-id when none is sent', async () => {
      const response = await request(BASE_URL)
        .get('/plans')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      const correlationId = response.headers['x-request-id'];
      expect(correlationId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
      );
    });
  });

  describe('Input validation whitelist', () => {
    it('rejects unknown fields in the create body', async () => {
      const response = await request(BASE_URL)
        .post('/plans/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          channelId,
          name: uniqueId('plan'),
          isAdmin: true,
        });
      expect(response.status).toBe(400);
    });

    it('rejects unknown fields in the update body', async () => {
      const response = await request(BASE_URL)
        .patch(`/plans/${planId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({ evilField: 'x' });
      expect(response.status).toBe(400);
    });
  });

  describe('Permission denial (negative)', () => {
    it('POST /plans/create returns 403 when API key lacks CmsPostCreate', async () => {
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .post('/plans/create')
        .set('X-API-KEY', apiKey)
        .send({ channelId: uniqueUuid(), name: uniqueId('plan') });
      expect(response.status).toBe(403);
    });

    it('PATCH /plans/:id returns 403 when API key lacks CmsPostCreate', async () => {
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .patch(`/plans/${planId}`)
        .set('X-API-KEY', apiKey)
        .send({ name: uniqueId('updated-plan') });
      expect(response.status).toBe(403);
    });

    it('DELETE /plans/:id returns 403 when API key lacks CmsPostDelete', async () => {
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .delete(`/plans/${planId}`)
        .set('X-API-KEY', apiKey)
        .send({});
      expect(response.status).toBe(403);
    });
  });

  describe('PATCH /plans/:id/restore (round-trip)', () => {
    let restorePlanId: string;

    beforeAll(async () => {
      const response = await request(BASE_URL)
        .post('/plans/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({ channelId: uniqueUuid(), name: uniqueId('restore-plan') });
      expect(response.status).toBe(201);
      restorePlanId = response.body.success.id;
    });

    it('restores a soft-deleted plan and returns 200', async () => {
      const delResponse = await request(BASE_URL)
        .delete(`/plans/${restorePlanId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(delResponse.status).toBe(200);

      const restoreResponse = await request(BASE_URL)
        .patch(`/plans/${restorePlanId}/restore`)
        .set('X-API-KEY', apiKeyAuth());
      expect(restoreResponse.status).toBe(200);
    });

    it('restored plan is readable via GET /plans/:id', async () => {
      const response = await request(BASE_URL)
        .get(`/plans/${restorePlanId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(response.body.success).toHaveProperty('id', restorePlanId);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).patch(
        `/plans/${restorePlanId}/restore`,
      );
      expect(response.status).toBe(401);
    });

    it('returns 403 when API key lacks CmsPostRestore', async () => {
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .patch(`/plans/${restorePlanId}/restore`)
        .set('X-API-KEY', apiKey)
        .send({});
      expect(response.status).toBe(403);
    });

    it('returns 400 for non-UUID plan id', async () => {
      const response = await request(BASE_URL)
        .patch('/plans/not-a-uuid/restore')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(400);
    });
  });
});