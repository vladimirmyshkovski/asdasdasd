import request from 'supertest';
import { apiKeyAuth, uniqueId } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('CustomRole (e2e)', () => {
  let orgId: string;

  beforeAll(async () => {
    // Create an organization first
    const orgResponse = await request(BASE_URL)
      .post('/auth/organizations')
      .set('X-API-KEY', apiKeyAuth())
      .send({ name: uniqueId('org'), description: 'Test organization for custom role tests' });
    expect(orgResponse.status).toBe(201);
    orgId = orgResponse.body.success?.id;
    expect(orgId).toBeDefined();
  });

  describe('POST /auth/customroles', () => {
    it('creates a custom role and returns 201', async () => {
      const name = uniqueId('role');
      const res = await request(BASE_URL)
        .post('/auth/customroles')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          organizationId: orgId,
          name,
          permissions: [],
        });
      expect(res.status).toBe(201);
    });
  });

  describe('GET /auth/customroles/:id', () => {
    it('retrieves a custom role by id and returns 200', async () => {
      const name = uniqueId('role');
      const createRes = await request(BASE_URL)
        .post('/auth/customroles')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          organizationId: orgId,
          name,
          permissions: [],
        });
      expect(createRes.status).toBe(201);
      const id = createRes.body.id ?? createRes.body.success?.id;

      const res = await request(BASE_URL).get(`/auth/customroles/${id}`).set('X-API-KEY', apiKeyAuth());
      expect(res.status).toBe(200);
    });
  });

  describe('PATCH /auth/customroles/:id', () => {
    it('updates a custom role and returns 200', async () => {
      const name = uniqueId('role');
      const createRes = await request(BASE_URL)
        .post('/auth/customroles')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          organizationId: orgId,
          name,
          permissions: [],
        });
      expect(createRes.status).toBe(201);
      const id = createRes.body.id ?? createRes.body.success?.id;

      const updatedName = uniqueId('role');
      const res = await request(BASE_URL)
        .patch(`/auth/customroles/${id}`)
        .set('X-API-KEY', apiKeyAuth())
        .send({ name: updatedName });
      expect(res.status).toBe(200);
    });
  });

  describe('DELETE /auth/customroles/:id', () => {
    it('deletes a custom role and returns 200', async () => {
      const name = uniqueId('role');
      const createRes = await request(BASE_URL)
        .post('/auth/customroles')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          organizationId: orgId,
          name,
          permissions: [],
        });
      expect(createRes.status).toBe(201);
      const id = createRes.body.id ?? createRes.body.success?.id;

      const res = await request(BASE_URL)
        .delete(`/auth/customroles/${id}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(res.status).toBe(200);
    });
  });
});
