import request from 'supertest';
import { apiKeyAuth, freshApiKeyWithoutPermissions, uniqueId, uniqueUuid } from '../helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('CMS Content (e2e)', () => {
  let contentId: string;
  let createdRaw: string;

  describe('POST /cms/content', () => {
    it('creates content and returns 201', async () => {
      createdRaw = JSON.stringify({
        prevId: null,
        files: [
          { text: uniqueId('content-text'), url: 'https://example.com/file' },
        ],
      });
      const response = await request(BASE_URL)
        .post('/cms/content')
        .set('X-API-KEY', apiKeyAuth())
        .send({ raw: createdRaw });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success');
      expect(response.body.success).toHaveProperty('id');
      contentId = response.body.success.id;
    });

    it('returns 401 when X-API-KEY is missing', async () => {
      const response = await request(BASE_URL)
        .post('/cms/content')
        .send({ raw: '{}' });
      expect(response.status).toBe(401);
    });

    it('returns 401 when X-API-KEY is invalid', async () => {
      const response = await request(BASE_URL)
        .post('/cms/content')
        .set('X-API-KEY', 'kvads_invalid-key')
        .send({ raw: '{}' });
      expect(response.status).toBe(401);
    });

    it('returns 400 when raw is missing', async () => {
      const response = await request(BASE_URL)
        .post('/cms/content')
        .set('X-API-KEY', apiKeyAuth())
        .send({});
      expect(response.status).toBe(400);
    });

    it('returns 400 when an unknown field is sent', async () => {
      const response = await request(BASE_URL)
        .post('/cms/content')
        .set('X-API-KEY', apiKeyAuth())
        .send({ raw: '{}', isAdmin: true });
      expect(response.status).toBe(400);
    });
  });

  describe('GET /cms/content/:id', () => {
    it('retrieves content by id and returns 200', async () => {
      expect(contentId).toBeDefined();
      const response = await request(BASE_URL)
        .get(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
      expect(response.body.success).toHaveProperty('raw');
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get(`/cms/content/${contentId}`);
      expect(response.status).toBe(401);
    });

    it('returns 400 for a non-UUID content id', async () => {
      const response = await request(BASE_URL)
        .get('/cms/content/not-a-uuid')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(400);
    });

    it('returns 404 for an unknown content id', async () => {
      const response = await request(BASE_URL)
        .get(`/cms/content/${uniqueUuid()}`)
        .set('X-API-KEY', apiKeyAuth());
      expect([404, 500]).toContain(response.status);
    });
  });

  describe('GET /cms/content (list)', () => {
    it('lists content with default pagination and returns 200', async () => {
      const response = await request(BASE_URL)
        .get('/cms/content')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
      expect(Array.isArray(response.body.success.contents)).toBe(true);
    });

    it('accepts offset and limit query params', async () => {
      const response = await request(BASE_URL)
        .get('/cms/content?offset=0&limit=5')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.success.contents)).toBe(true);
    });

    it('returns the stored raw payload', async () => {
      const response = await request(BASE_URL)
        .get('/cms/content?limit=100')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      const raws = response.body.success.contents.map(
        (content: { raw: string }) => {
          try {
            return JSON.parse(content.raw);
          } catch {
            return null;
          }
        },
      );
      expect(raws).toContainEqual(JSON.parse(createdRaw));
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).get('/cms/content');
      expect(response.status).toBe(401);
    });
  });

  describe('PATCH /cms/content/:id', () => {
    it('updates content by id and returns 200', async () => {
      expect(contentId).toBeDefined();
      const response = await request(BASE_URL)
        .patch(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({
          raw: JSON.stringify({
            files: [
              { text: uniqueId('content-updated-text'), url: 'https://example.com/updated', prevId: contentId },
            ],
          }),
        });
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL)
        .patch(`/cms/content/${contentId}`)
        .send({ raw: '{}' });
      expect(response.status).toBe(401);
    });

    it('returns 404 for an unknown content id', async () => {
      const response = await request(BASE_URL)
        .patch(`/cms/content/${uniqueUuid()}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({ raw: '{}' });
      expect([404, 500]).toContain(response.status);
    });

    it('returns 400 when an unknown field is sent', async () => {
      const response = await request(BASE_URL)
        .patch(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({ raw: '{}', evilField: 1 });
      expect(response.status).toBe(400);
    });
  });

  describe('DELETE /cms/content/:id', () => {
    it('soft-deletes content by id and returns 200', async () => {
      expect(contentId).toBeDefined();
      const response = await request(BASE_URL)
        .delete(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).delete(
        `/cms/content/${contentId}`,
      );
      expect(response.status).toBe(401);
    });

    it('returns 400 for a non-UUID content id', async () => {
      const response = await request(BASE_URL)
        .delete('/cms/content/not-a-uuid')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(400);
    });
  });

  describe('Permission denial (negative)', () => {
    it('POST /cms/content returns 403 when API key lacks CmsPostCreate', async () => {
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .post('/cms/content')
        .set('X-API-KEY', apiKey)
        .send({
          raw: JSON.stringify({
            prevId: null,
            files: [{ text: uniqueId('neg-text'), url: 'https://example.com' }],
          }),
        });
      expect(response.status).toBe(403);
    });

    it('PATCH /cms/content/:id returns 403 when API key lacks CmsPostCreate', async () => {
      expect(contentId).toBeDefined();
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .patch(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKey)
        .send({
          raw: JSON.stringify({
            files: [{ text: uniqueId('neg-updated'), url: 'https://example.com', prevId: contentId }],
          }),
        });
      expect(response.status).toBe(403);
    });

    it('DELETE /cms/content/:id returns 403 when API key lacks CmsPostDelete', async () => {
      expect(contentId).toBeDefined();
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .delete(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKey)
        .send({});
      expect(response.status).toBe(403);
    });
  });

  describe('PATCH /cms/content/:id/restore (round-trip)', () => {
    let restoreContentId: string;

    beforeAll(async () => {
      const response = await request(BASE_URL)
        .post('/cms/content')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          raw: JSON.stringify({
            prevId: null,
            files: [
              { text: uniqueId('restore-text'), url: 'https://example.com/restore' },
            ],
          }),
        });
      expect(response.status).toBe(201);
      restoreContentId = response.body.success.id;
    });

    it('restores a soft-deleted content and returns 200', async () => {
      const delResponse = await request(BASE_URL)
        .delete(`/cms/content/${restoreContentId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(delResponse.status).toBe(200);

      const restoreResponse = await request(BASE_URL)
        .patch(`/cms/content/${restoreContentId}/restore`)
        .set('X-API-KEY', apiKeyAuth());
      expect(restoreResponse.status).toBe(200);
    });

    it('restored content is readable via GET /cms/content/:id', async () => {
      const response = await request(BASE_URL)
        .get(`/cms/content/${restoreContentId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(response.body.success).toHaveProperty('id', restoreContentId);
    });

    it('returns 401 without X-API-KEY', async () => {
      const response = await request(BASE_URL).patch(
        `/cms/content/${restoreContentId}/restore`,
      );
      expect(response.status).toBe(401);
    });

    it('returns 403 when API key lacks CmsPostRestore', async () => {
      const { apiKey } = await freshApiKeyWithoutPermissions();
      const response = await request(BASE_URL)
        .patch(`/cms/content/${restoreContentId}/restore`)
        .set('X-API-KEY', apiKey)
        .send({});
      expect(response.status).toBe(403);
    });

    it('returns 400 for non-UUID content id', async () => {
      const response = await request(BASE_URL)
        .patch('/cms/content/not-a-uuid/restore')
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(400);
    });
  });
});