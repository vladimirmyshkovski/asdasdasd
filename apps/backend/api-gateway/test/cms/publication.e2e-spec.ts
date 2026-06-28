import request from 'supertest';
import { apiKeyAuth, uniqueId, uniqueUuid } from '../helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('CMS Publication (e2e)', () => {
  let planId: string;
  let contentId: string;
  let publicationId: string;
  const channelId = uniqueUuid();

  beforeAll(async () => {
    // Create a plan first
    const planResponse = await request(BASE_URL)
      .post('/plans/create')
      .set('X-API-KEY', apiKeyAuth())
      .send({ channelId, name: uniqueId('plan') });
    expect(planResponse.status).toBe(201);
    planId = planResponse.body.success?.id;
    expect(planId).toBeDefined();

    // Create content
    const contentResponse = await request(BASE_URL)
      .post('/cms/content')
      .set('X-API-KEY', apiKeyAuth())
      .send({
        raw: JSON.stringify({
          prevId: null,
          files: [{ text: uniqueId('pub-content-text'), url: 'https://example.com/pub' }],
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
        .send({
          planId,
          contentId,
          channelId,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success');
      expect(response.body.success).toHaveProperty('id');
      publicationId = response.body.success.id;
    });
  });

  describe('GET /cms/publications/:id', () => {
    it('retrieves a publication by id and returns 200', async () => {
      expect(publicationId).toBeDefined();

      const response = await request(BASE_URL)
        .get(`/cms/publications/${publicationId}`)
        .set('X-API-KEY', apiKeyAuth());

      // TEMP DEBUG #85: log full body to surface real error
      console.log('DEBUG-#85 response status:', response.status);
      console.log('DEBUG-#85 response body:', JSON.stringify(response.body));

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });
  });
});
