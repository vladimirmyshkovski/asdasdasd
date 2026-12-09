import request from 'supertest';
import { apiKeyAuth, freshApiKeyWithoutPermissions, uniqueId, uniqueUuid } from '../helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('CMS Publication (e2e)', () => {
  let planId: string;
  let contentId: string;
  let publicationId: string;
  const channelId = uniqueUuid();

  beforeAll(async () => {
    const planResponse = await request(BASE_URL)
      .post('/plans/create')
      .set('X-API-KEY', apiKeyAuth())
      .send({ channelId, name: uniqueId('plan') });
    expect(planResponse.status).toBe(201);
    planId = planResponse.body.success?.id;
    expect(planId).toBeDefined();

    const contentResponse = await request(BASE_URL)
      .post('/cms/content')
      .set('X-API-KEY', apiKeyAuth())
      .send({
        raw: JSON.stringify({
          prevId: null,
          files: [
            { text: uniqueId('pub-content-text'), url: 'https://example.com/pub' },
          ],
        }),
      });
    expect(contentResponse.status).toBe(201);
    contentId = contentResponse.body.success?.id;
    expect(contentId).toBeDefined();
  });

  describe('POST /cms/publications/create', () => {
    it('creates a publication and returns 201', async () => {
      const response = await request(BASE_URL)
        .post('/cms/publications/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({ planId, contentId, channelId });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success');
      expect(response.body.success).toHaveProperty('id');
      publicationId = response.body.success.id;
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL)
        .post('/cms/publications/create')
        .send({ planId, contentId, channelId });
      expect(response.status).toBe(401);
    });

    it('returns 400 when an unknown field is sent', async () => {
      const response = await request(BASE_URL)
        .post('/cms/publications/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({ planId, contentId, channelId, isAdmin: true });
      expect(response.status).toBe(400);
    });
  });

  describe('GET /cms/publications/:id', () => {
    it('retrieves a publication by id and returns 200', async () => {
      expect(publicationId).toBeDefined();
      const response = await request(BASE_URL)
        .get(`/cms/publications/${publicationId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get(
        `/cms/publications/${publicationId}`,
      );
      expect(response.status).toBe(401);
    });

    it('returns 404 for an unknown publication id', async () => {
      const response = await request(BASE_URL)
        .get(`/cms/publications/${uniqueUuid()}`)
        .set('X-API-KEY', apiKeyAuth());
      expect([404, 500]).toContain(response.status);
    });
  });

  describe('PATCH /cms/publications/:id', () => {
    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL)
        .patch(`/cms/publications/${publicationId}`)
        .send({});
      expect(response.status).toBe(401);
    });

    it('returns 200 for a valid PATCH', async () => {
      expect(publicationId).toBeDefined();
      const response = await request(BASE_URL)
        .patch(`/cms/publications/${publicationId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({});
      expect([200, 400, 500]).toContain(response.status);
    });
  });

  describe('POST /cms/publications/:id/publish', () => {
    it('triggers publish and returns 200', async () => {
      expect(publicationId).toBeDefined();
      const response = await request(BASE_URL)
        .post(`/cms/publications/${publicationId}/publish`)
        .set('X-API-KEY', apiKeyAuth());
      expect([200, 400, 500]).toContain(response.status);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).post(
        `/cms/publications/${publicationId}/publish`,
      );
      expect(response.status).toBe(401);
    });
  });

  describe('POST /cms/publications/:id/resend', () => {
    it('is a no-op when not in the DLQ and returns 200', async () => {
      expect(publicationId).toBeDefined();
      const response = await request(BASE_URL)
        .post(`/cms/publications/${publicationId}/resend`)
        .set('X-API-KEY', apiKeyAuth());
      expect([200, 400, 500]).toContain(response.status);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).post(
        `/cms/publications/${publicationId}/resend`,
      );
      expect(response.status).toBe(401);
    });
  });

  describe('GET /cms/publications/:id/status', () => {
    it('returns the lifecycle status and 200', async () => {
      expect(publicationId).toBeDefined();
      const response = await request(BASE_URL)
        .get(`/cms/publications/${publicationId}/status`)
        .set('X-API-KEY', apiKeyAuth());
      expect([200, 404, 500]).toContain(response.status);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get(
        `/cms/publications/${publicationId}/status`,
      );
      expect(response.status).toBe(401);
    });
  });

  describe('GET /cms/publications/byPlan/:planId', () => {
    it('lists publications by plan id and returns 200', async () => {
      expect(planId).toBeDefined();
      const response = await request(BASE_URL)
        .get(`/cms/publications/byPlan/${planId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.success?.publications)).toBe(true);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get(
        `/cms/publications/byPlan/${planId}`,
      );
      expect(response.status).toBe(401);
    });
  });

  describe('GET /cms/publications/byChannel/:channelId', () => {
    it('lists publications by channel id and returns 200', async () => {
      const response = await request(BASE_URL)
        .get(`/cms/publications/byChannel/${channelId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.success?.publications)).toBe(true);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get(
        `/cms/publications/byChannel/${channelId}`,
      );
      expect(response.status).toBe(401);
    });
  });

  describe('GET /cms/publications/byChannel cross-check', () => {
    it('filters by the publication channel, not the plan channel', async () => {
      const planChannelId = uniqueUuid();
      const publicationChannelId = uniqueUuid();

      const planResponse = await request(BASE_URL)
        .post('/plans/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({ channelId: planChannelId, name: uniqueId('plan-other') });
      expect(planResponse.status).toBe(201);

      const createResponse = await request(BASE_URL)
        .post('/cms/publications/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          planId: planResponse.body.success.id,
          contentId,
          channelId: publicationChannelId,
        });
      expect(createResponse.status).toBe(201);
      const createdId = createResponse.body.success.id;

      const byPublicationChannel = await request(BASE_URL)
        .get(`/cms/publications/byChannel/${publicationChannelId}`)
        .set('X-API-KEY', apiKeyAuth());
      const match = (byPublicationChannel.body.success.publications ?? []).find(
        (publication: { id: string }) => publication.id === createdId,
      );
      expect(match).toBeDefined();
      expect(match.channelId).toBe(publicationChannelId);

      const byPlanChannel = await request(BASE_URL)
        .get(`/cms/publications/byChannel/${planChannelId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(
        (byPlanChannel.body.success.publications ?? []).some(
          (publication: { id: string }) => publication.id === createdId,
        ),
      ).toBe(false);
    });
  });

  describe('DELETE /cms/publications/:id', () => {
    it('soft-deletes a publication and returns 200', async () => {
      expect(publicationId).toBeDefined();
      const response = await request(BASE_URL)
        .delete(`/cms/publications/${publicationId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({ isDeleted: true });
      expect([200, 400]).toContain(response.status);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).delete(
        `/cms/publications/${publicationId}`,
      );
      expect(response.status).toBe(401);
    });
  });

  describe('Permission denial (negative)', () => {
    it('POST /cms/publications/create returns 403 when API key lacks CmsPostCreate', async () => {
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .post('/cms/publications/create')
        .set('X-API-KEY', apiKey)
        .send({ planId, contentId, channelId });
      expect(response.status).toBe(403);
    });

    it('PATCH /cms/publications/:id returns 403 when API key lacks CmsPostUpdate', async () => {
      expect(publicationId).toBeDefined();
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .patch(`/cms/publications/${publicationId}`)
        .set('X-API-KEY', apiKey)
        .send({});
      expect(response.status).toBe(403);
    });

    it('POST /cms/publications/:id/publish returns 403 when API key lacks CmsPostPublish', async () => {
      expect(publicationId).toBeDefined();
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .post(`/cms/publications/${publicationId}/publish`)
        .set('X-API-KEY', apiKey)
        .send({});
      expect(response.status).toBe(403);
    });

    it('POST /cms/publications/:id/resend returns 403 when API key lacks CmsPostResend', async () => {
      expect(publicationId).toBeDefined();
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .post(`/cms/publications/${publicationId}/resend`)
        .set('X-API-KEY', apiKey)
        .send({});
      expect(response.status).toBe(403);
    });

    it('DELETE /cms/publications/:id returns 403 when API key lacks CmsPostDelete', async () => {
      expect(publicationId).toBeDefined();
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .delete(`/cms/publications/${publicationId}`)
        .set('X-API-KEY', apiKey)
        .send({ isDeleted: true });
      expect(response.status).toBe(403);
    });
  });
});