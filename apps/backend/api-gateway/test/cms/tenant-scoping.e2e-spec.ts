import request from 'supertest';
import { apiKeyAuth, freshApiKey, uniqueId, uniqueUuid } from '../helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

/**
 * Cross-tenant isolation for cms-service (#185).
 *
 * `apiKeyAuth()` resolves to the seeded owner organization; `freshApiKey()`
 * creates an isolated account + organization. The second tenant owns none of
 * the first tenant's rows, so every id-based operation on them must fail and
 * every list must come back without them.
 */
describe('CMS tenant scoping (e2e)', () => {
  const channelId = uniqueUuid();
  let otherTenantKey: string;

  let contentId: string;
  let planId: string;
  let publicationId: string;

  beforeAll(async () => {
    const fresh = await freshApiKey();
    otherTenantKey = fresh.apiKey;

    const contentResponse = await request(BASE_URL)
      .post('/cms/content')
      .set('X-API-KEY', apiKeyAuth())
      .send({
        raw: JSON.stringify({
          prevId: null,
          files: [
            {
              text: uniqueId('tenant-scoped-content'),
              url: 'https://example.com/tenant',
            },
          ],
        }),
      });
    expect(contentResponse.status).toBe(201);
    contentId = contentResponse.body.success?.id;
    expect(contentId).toBeDefined();

    const planResponse = await request(BASE_URL)
      .post('/plans/create')
      .set('X-API-KEY', apiKeyAuth())
      .send({ channelId, name: uniqueId('tenant-scoped-plan') });
    expect(planResponse.status).toBe(201);
    planId = planResponse.body.success?.id;
    expect(planId).toBeDefined();

    const publicationResponse = await request(BASE_URL)
      .post('/cms/publications/create')
      .set('X-API-KEY', apiKeyAuth())
      .send({ planId, contentId, channelId });
    expect(publicationResponse.status).toBe(201);
    publicationId = publicationResponse.body.success?.id;
    expect(publicationId).toBeDefined();
  });

  it('lets the foreign tenant create its own content (key is usable)', async () => {
    const response = await request(BASE_URL)
      .post('/cms/content')
      .set('X-API-KEY', otherTenantKey)
      .send({
        raw: JSON.stringify({
          prevId: null,
          files: [
            { text: uniqueId('other-tenant'), url: 'https://example.com/o' },
          ],
        }),
      });

    expect(response.status).toBe(201);
    expect(response.body.success?.id).toBeDefined();
    expect(response.body.success.id).not.toBe(contentId);
  });

  describe('content', () => {
    it('does not return another tenant content by id', async () => {
      const response = await request(BASE_URL)
        .get(`/cms/content/${contentId}`)
        .set('X-API-KEY', otherTenantKey);

      expect([403, 404, 500]).toContain(response.status);
      expect(response.body.success).toBeUndefined();
    });

    it('does not list another tenant content', async () => {
      const response = await request(BASE_URL)
        .get('/cms/content')
        .set('X-API-KEY', otherTenantKey);

      expect(response.status).toBe(200);
      const ids = (response.body.success?.contents ?? []).map(
        (row: { id: string }) => row.id,
      );
      expect(ids).not.toContain(contentId);
    });

    it('does not update another tenant content', async () => {
      const response = await request(BASE_URL)
        .patch(`/cms/content/${contentId}`)
        .set('X-API-KEY', otherTenantKey)
        .send({ raw: JSON.stringify({ files: [] }) });

      expect([403, 404, 500]).toContain(response.status);
      expect(response.body.success).toBeUndefined();

      const stillThere = await request(BASE_URL)
        .get(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(stillThere.status).toBe(200);
    });

    it('does not delete another tenant content', async () => {
      const response = await request(BASE_URL)
        .delete(`/cms/content/${contentId}`)
        .set('X-API-KEY', otherTenantKey);

      expect([403, 404, 500]).toContain(response.status);
      expect(response.body.success).toBeUndefined();

      const stillThere = await request(BASE_URL)
        .get(`/cms/content/${contentId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(stillThere.status).toBe(200);
    });
  });

  describe('plan', () => {
    it('does not return another tenant plan by id', async () => {
      const response = await request(BASE_URL)
        .get(`/plans/${planId}`)
        .set('X-API-KEY', otherTenantKey);

      expect([403, 404, 500]).toContain(response.status);
      expect(response.body.success).toBeUndefined();
    });

    it('does not list another tenant plan', async () => {
      const response = await request(BASE_URL)
        .get('/plans')
        .set('X-API-KEY', otherTenantKey);

      expect(response.status).toBe(200);
      const ids = (response.body.success?.plans ?? []).map(
        (row: { id: string }) => row.id,
      );
      expect(ids).not.toContain(planId);
    });

    it('does not update another tenant plan', async () => {
      const response = await request(BASE_URL)
        .patch(`/plans/${planId}`)
        .set('X-API-KEY', otherTenantKey)
        .send({ name: uniqueId('hijacked-plan') });

      expect([403, 404, 500]).toContain(response.status);
      expect(response.body.success).toBeUndefined();
    });

    it('does not delete another tenant plan', async () => {
      const response = await request(BASE_URL)
        .delete(`/plans/${planId}`)
        .set('X-API-KEY', otherTenantKey);

      // DELETE /plans/:id returns 200 with an `error` body by design.
      expect(response.body.success).toBeUndefined();
      expect([200, 403, 404, 500]).toContain(response.status);

      const stillThere = await request(BASE_URL)
        .get(`/plans/${planId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(stillThere.status).toBe(200);
    });
  });

  describe('publication', () => {
    it('does not return another tenant publication by id', async () => {
      const response = await request(BASE_URL)
        .get(`/cms/publications/${publicationId}`)
        .set('X-API-KEY', otherTenantKey);

      expect([403, 404, 500]).toContain(response.status);
      expect(response.body.success).toBeUndefined();
    });

    it('does not publish another tenant publication', async () => {
      const response = await request(BASE_URL)
        .post(`/cms/publications/${publicationId}/publish`)
        .set('X-API-KEY', otherTenantKey);

      expect([403, 404, 500]).toContain(response.status);
      expect(response.body.success).toBeUndefined();
    });

    it('does not delete another tenant publication', async () => {
      const response = await request(BASE_URL)
        .delete(`/cms/publications/${publicationId}`)
        .set('X-API-KEY', otherTenantKey);

      expect([403, 404, 500]).toContain(response.status);
      expect(response.body.success).toBeUndefined();

      const stillThere = await request(BASE_URL)
        .get(`/cms/publications/${publicationId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(stillThere.status).toBe(200);
    });

    it('does not list another tenant publications by plan', async () => {
      const response = await request(BASE_URL)
        .get(`/cms/publications/byPlan/${planId}`)
        .set('X-API-KEY', otherTenantKey);

      expect([403, 404, 500]).toContain(response.status);
      const ids = (response.body.success?.publications ?? []).map(
        (row: { id: string }) => row.id,
      );
      expect(ids).not.toContain(publicationId);
    });
  });
});
