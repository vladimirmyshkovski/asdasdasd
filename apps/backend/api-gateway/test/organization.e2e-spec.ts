import request from 'supertest';
import { freshApiKey, uniqueId } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('Organization (e2e)', () => {
  describe('POST /auth/organizations', () => {
    it('creates an organization and returns 201', async () => {
      const { apiKey } = await freshApiKey();
      const name = uniqueId('org');
      const response = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name, description: 'Test organization' });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success');
    });
  });

  describe('GET /auth/organizations/:id', () => {
    it('retrieves an organization by id and returns 200', async () => {
      const { apiKey } = await freshApiKey();
      const name = uniqueId('org');
      const createResponse = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name, description: 'Test organization' });

      expect(createResponse.status).toBe(201);
      const orgId = createResponse.body.success?.id;
      expect(orgId).toBeDefined();

      const response = await request(BASE_URL)
        .get(`/auth/organizations/${orgId}`)
        .set('X-API-KEY', apiKey);

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /auth/organizations/:id', () => {
    it('updates an organization and returns 200', async () => {
      const { apiKey } = await freshApiKey();
      const name = uniqueId('org');
      const createResponse = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name, description: 'Test organization' });

      expect(createResponse.status).toBe(201);
      const orgId = createResponse.body.success?.id;
      expect(orgId).toBeDefined();

      const response = await request(BASE_URL)
        .patch(`/auth/organizations/${orgId}`)
        .set('X-API-KEY', apiKey)
        .send({ name: `${name}-updated`, description: 'Updated description' });

      expect(response.status).toBe(200);
    });
  });

  describe('GET /auth/organizations', () => {
    it('lists organizations and returns 200', async () => {
      const { apiKey } = await freshApiKey();
      const name = uniqueId('org-list');
      const created = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name });

      expect(created.status).toBe(201);
      const orgId = created.body.success?.id;
      expect(orgId).toBeDefined();

      const response = await request(BASE_URL)
        .get('/auth/organizations')
        .set('X-API-KEY', apiKey);

      expect(response.status).toBe(200);
      expect(response.body.success?.total).toBeGreaterThanOrEqual(1);
      const ids = (response.body.success?.organizations ?? []).map(
        (org: { id: string }) => org.id,
      );
      expect(ids).toContain(orgId);
    });
  });

  describe('DELETE /auth/organizations/:id', () => {
    it('deletes an organization and returns 200', async () => {
      const { apiKey } = await freshApiKey();
      const name = uniqueId('org');
      const createResponse = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name, description: 'Test organization' });

      expect(createResponse.status).toBe(201);
      const orgId = createResponse.body.success?.id;
      expect(orgId).toBeDefined();

      const response = await request(BASE_URL)
        .delete(`/auth/organizations/${orgId}`)
        .set('X-API-KEY', apiKey);

      expect(response.status).toBe(200);
    });
  });

  describe('Validation guard', () => {
    it('returns 400 when POST /auth/organizations body is missing required name', async () => {
      const { apiKey } = await freshApiKey();
      const response = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ description: 'x' });

      expect(response.status).toBe(400);
    });
  });
});
