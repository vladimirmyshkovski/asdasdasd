import request from 'supertest';
import { apiKeyAuth, uniqueId, uniqueUuid } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('Organization lifecycle (e2e) — #97', () => {
  describe('Free Tier quota (POST /auth/organizations)', () => {
    it('creates the first organization successfully (201)', async () => {
      const name = uniqueId('quota-org');
      const response = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKeyAuth())
        .send({ name, description: 'first org' });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success');
    });

    it('rejects a 2nd organization on Free tier with QUOTA_EXCEEDED (402)', async () => {
      const name1 = uniqueId('quota-org');
      const first = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKeyAuth())
        .send({ name: name1 });
      expect(first.status).toBe(201);

      const name2 = uniqueId('quota-org');
      const second = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKeyAuth())
        .send({ name: name2 });

      expect(second.status).toBe(402);
      expect(second.body?.error?.code).toBe('QUOTA_EXCEEDED');
    });
  });

  describe('Soft-delete (POST /auth/organizations/:id/soft-delete)', () => {
    it('soft-deletes an organization (200) and hides it from list', async () => {
      const name = uniqueId('soft-del');
      const created = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKeyAuth())
        .send({ name });

      expect(created.status).toBe(201);
      const orgId = created.body?.success?.id;
      expect(orgId).toBeDefined();

      const soft = await request(BASE_URL)
        .post(`/auth/organizations/${orgId}/soft-delete`)
        .set('X-API-KEY', apiKeyAuth());

      expect(soft.status).toBe(200);
      expect(soft.body?.success?.organizationId).toBe(orgId);

      const list = await request(BASE_URL)
        .get('/auth/organizations')
        .query({ accountId: created.body?.success?.accountId ?? '' })
        .set('X-API-KEY', apiKeyAuth());

      expect(list.status).toBe(200);
      const ids = (list.body?.success?.organizations ?? []).map(
        (o: { id: string }) => o.id,
      );
      expect(ids).not.toContain(orgId);
    });
  });

  describe('Leave (POST /auth/organizations/:id/leave)', () => {
    it('leaves an organization as Owner (solo → soft-delete org)', async () => {
      const name = uniqueId('leave-owner');
      const created = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKeyAuth())
        .send({ name });

      expect(created.status).toBe(201);
      const orgId = created.body?.success?.id;
      expect(orgId).toBeDefined();

      const left = await request(BASE_URL)
        .post(`/auth/organizations/${orgId}/leave`)
        .set('X-API-KEY', apiKeyAuth());

      expect(left.status).toBe(200);
      expect(left.body?.success?.wasOwner).toBe(true);
      expect(left.body?.success?.organizationDeleted).toBe(true);
    });

    it('blocks Owner leave when other active Members exist (409 TRANSFER_REQUIRED)', async () => {
      const name = uniqueId('leave-blocked');
      const created = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKeyAuth())
        .send({ name });

      expect(created.status).toBe(201);
      const orgId = created.body?.success?.id;
      expect(orgId).toBeDefined();

      const otherMemberId = uniqueUuid();
      const blocked = await request(BASE_URL)
        .post(`/auth/organizations/${orgId}/leave`)
        .set('X-API-KEY', apiKeyAuth())
        .send({ otherMemberId });

      expect(blocked.status).toBe(409);
      expect(blocked.body?.error?.code).toBe('TRANSFER_REQUIRED');
    });
  });
});