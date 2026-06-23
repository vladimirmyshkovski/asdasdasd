import request from 'supertest';
import { apiKeyAuth, uniqueId } from '../helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('CMS Content (e2e)', () => {
  let contentId: string;

  describe('POST /cms/content', () => {
    it('creates content and returns 201', async () => {
      const response = await request(BASE_URL)
        .post('/cms/content')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          raw: JSON.stringify({
            prevId: null,
            files: [{ text: uniqueId('content-text'), url: 'https://example.com/file' }],
          }),
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success');
      expect(response.body.success).toHaveProperty('id');
      contentId = response.body.success.id;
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
  });

  describe('PATCH /cms/content/:id', () => {
    it('updates content by id and returns 200', async () => {
      expect(contentId).toBeDefined();

      const response = await request(BASE_URL)
        .patch(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({
          raw: JSON.stringify({
            files: [{ text: uniqueId('content-updated-text'), url: 'https://example.com/updated', prevId: contentId }],
          }),
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });
  });

  describe('DELETE /cms/content/:id', () => {
    it('deletes content by id and returns 200', async () => {
      expect(contentId).toBeDefined();

      const response = await request(BASE_URL)
        .delete(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKeyAuth());

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });
  });
});
