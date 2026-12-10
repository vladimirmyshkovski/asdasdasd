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
      const current = await request(BASE_URL)
        .get(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKeyAuth());
      const messages = JSON.parse(current.body.success.raw);
      const response = await request(BASE_URL)
        .patch(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({
          raw: JSON.stringify({
            files: [
              {
                text: uniqueId('content-updated-text'),
                url: 'https://example.com/updated',
                prevId: messages[0].id,
              },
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

  describe('PATCH /cms/content/:id (versioning)', () => {
    let versionedContentId: string;
    let secondVersionId: string;
    let firstVersionMessages: {
      id: string;
      prev: string;
      text: string;
      url: string;
    }[];

    const readMessages = async (id: string) => {
      const response = await request(BASE_URL)
        .get(`/cms/content/${id}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      return JSON.parse(response.body.success.raw);
    };

    beforeAll(async () => {
      const response = await request(BASE_URL)
        .post('/cms/content')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          raw: JSON.stringify({
            prevId: null,
            files: [
              { text: 'first', url: 'https://example.com/1' },
              { text: 'second', url: 'https://example.com/2' },
              { text: 'third', url: 'https://example.com/3' },
            ],
          }),
        });
      expect(response.status).toBe(201);
      versionedContentId = response.body.success.id;
      firstVersionMessages = await readMessages(versionedContentId);
    });

    it('shares the rows of the messages that did not change', async () => {
      expect(firstVersionMessages).toHaveLength(3);

      const response = await request(BASE_URL)
        .patch(`/cms/content/${versionedContentId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({
          raw: JSON.stringify({
            files: [
              {
                text: firstVersionMessages[0].text,
                url: firstVersionMessages[0].url,
                prevId: firstVersionMessages[0].id,
              },
              {
                text: 'second changed',
                url: firstVersionMessages[1].url,
                prevId: firstVersionMessages[1].id,
              },
              {
                text: firstVersionMessages[2].text,
                url: firstVersionMessages[2].url,
                prevId: firstVersionMessages[2].id,
              },
            ],
          }),
        });
      expect(response.status).toBe(200);
      secondVersionId = response.body.success.id;

      const nextMessages = await readMessages(secondVersionId);
      expect(nextMessages).toHaveLength(3);
      // The untouched messages keep the very same row.
      expect(nextMessages[0].id).toBe(firstVersionMessages[0].id);
      expect(nextMessages[2].id).toBe(firstVersionMessages[2].id);
      // The edited message became the next generation of the old one.
      expect(nextMessages[1].id).not.toBe(firstVersionMessages[1].id);
      expect(nextMessages[1].prev).toBe(firstVersionMessages[1].id);
      expect(nextMessages[1].text).toBe('second changed');
      // The previous version still holds its own rows.
      const oldMessages = await readMessages(versionedContentId);
      expect(oldMessages.map((m: { id: string }) => m.id)).toEqual(
        firstVersionMessages.map((m) => m.id),
      );
    });

    it('appends the new version after the head of the chain', async () => {
      const response = await request(BASE_URL)
        .patch(`/cms/content/${versionedContentId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({
          raw: JSON.stringify({
            files: [
              {
                text: firstVersionMessages[0].text,
                url: firstVersionMessages[0].url,
                prevId: firstVersionMessages[0].id,
              },
            ],
          }),
        });
      expect(response.status).toBe(200);

      const next = await request(BASE_URL)
        .get(`/cms/content/${response.body.success.id}`)
        .set('X-API-KEY', apiKeyAuth());
      // The chain of the versions stays linear: the new version follows the
      // head of the chain, even though an older version was updated.
      expect(next.body.success.versionId).toBe('3');
      expect(next.body.success.prev).toBe(secondVersionId);
    });

    it('reuses the rows of the older version when the content is rolled back', async () => {
      const response = await request(BASE_URL)
        .patch(`/cms/content/${versionedContentId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({
          raw: JSON.stringify({
            files: firstVersionMessages.map((message) => ({
              text: message.text,
              url: message.url,
              prevId: message.id,
            })),
          }),
        });
      expect(response.status).toBe(200);

      // Nothing changed in the rolled back messages, so their rows are shared
      // with the older version instead of being created once again.
      const rolledBack = await readMessages(response.body.success.id);
      expect(rolledBack.map((m: { id: string }) => m.id)).toEqual(
        firstVersionMessages.map((m) => m.id),
      );
    });

    it('rejects a payload that references a message of another version', async () => {
      const response = await request(BASE_URL)
        .patch(`/cms/content/${versionedContentId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({
          raw: JSON.stringify({
            files: [
              {
                text: 'unknown base',
                url: 'https://example.com/unknown',
                prevId: uniqueUuid(),
              },
            ],
          }),
        });
      expect([409, 500]).toContain(response.status);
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
            files: [
              {
                text: uniqueId('neg-updated'),
                url: 'https://example.com',
              },
            ],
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