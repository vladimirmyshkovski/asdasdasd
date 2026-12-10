import request from 'supertest';
import {
  freshApiKey,
  freshApiKeyWithoutPermissions,
  uniqueId,
} from './helpers';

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

  describe('Permission guard (dedicated org permissions)', () => {
    let restricted: { apiKey: string; organizationId: string };
    let noPerms: { apiKey: string; organizationId: string };

    beforeAll(async () => {
      restricted = await freshApiKey({
        permissions: ['auth::Permission.OrgUpdate'],
      });
      noPerms = await freshApiKeyWithoutPermissions();
    });

    it('allows PATCH with OrgUpdate but rejects DELETE without OrgDelete', async () => {
      const update = await request(BASE_URL)
        .patch(`/auth/organizations/${restricted.organizationId}`)
        .set('X-API-KEY', restricted.apiKey)
        .send({ name: uniqueId('renamed'), description: 'updated' });

      expect(update.status).toBe(200);

      const remove = await request(BASE_URL)
        .delete(`/auth/organizations/${restricted.organizationId}`)
        .set('X-API-KEY', restricted.apiKey);

      expect(remove.status).toBe(403);
    });

    it('returns 403 for PATCH without OrgUpdate', async () => {
      const response = await request(BASE_URL)
        .patch(`/auth/organizations/${noPerms.organizationId}`)
        .set('X-API-KEY', noPerms.apiKey)
        .send({ name: uniqueId('nope'), description: 'nope' });

      expect(response.status).toBe(403);
    });

    it('returns 403 for DELETE without OrgDelete', async () => {
      const response = await request(BASE_URL)
        .delete(`/auth/organizations/${noPerms.organizationId}`)
        .set('X-API-KEY', noPerms.apiKey);

      expect(response.status).toBe(403);
    });

    it('returns 403 for soft-delete without OrgDelete', async () => {
      const response = await request(BASE_URL)
        .post(`/auth/organizations/${noPerms.organizationId}/soft-delete`)
        .set('X-API-KEY', noPerms.apiKey);

      expect(response.status).toBe(403);
    });
  });
});
