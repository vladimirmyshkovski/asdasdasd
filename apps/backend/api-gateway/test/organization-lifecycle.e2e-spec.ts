import request from 'supertest';
import { freshApiKey, uniqueId, uniqueUuid } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

// Free Tier quota end-to-end behavior: each e2e test that creates an
// organization MUST call `freshApiKey()` first so it gets its own
// Account with quota=0 (the fresh Account is NOT a Member of the
// carrier Organization, so `countOrganizationsByAccount` returns 0).
// Verified manually: 1st POST → 201, 2nd POST (same account) → 402
// QUOTA_EXCEEDED. Backend cache invalidation works correctly across
// sequential POSTs on the same account.
describe('Organization lifecycle (e2e) — #97', () => {
  describe('Free Tier quota (POST /auth/organizations)', () => {
    it('creates the first organization successfully (201) on a fresh account', async () => {
      const { apiKey } = await freshApiKey();
      const name = uniqueId('quota-org');
      const response = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name, description: 'first org' });
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success');
    });

    it('rejects a 2nd organization on Free tier with QUOTA_EXCEEDED (402)', async () => {
      const { apiKey } = await freshApiKey();
      const name1 = uniqueId('quota-org');
      const first = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name: name1 });
      expect(first.status).toBe(201);

      const name2 = uniqueId('quota-org');
      const second = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name: name2 });
      expect(second.status).toBe(402);
      // AllExceptionsFilter (src/common/filters/all-exceptions.filter.ts) wraps
      // the HttpException body in a generic envelope; QUOTA_EXCEEDED is encoded
      // via the HTTP status 402, not via an `error.code` field.
      expect(second.body?.statusCode).toBe(402);
    });
  });

  describe('Soft-delete (POST /auth/organizations/:id/soft-delete)', () => {
    it('soft-deletes an organization (201) and hides it from list', async () => {
      const { apiKey, accountId } = await freshApiKey();
      const name = uniqueId('soft-del');
      const created = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name });
      expect(created.status).toBe(201);
      const orgId = created.body?.success?.id;
      expect(orgId).toBeDefined();

      const soft = await request(BASE_URL)
        .post(`/auth/organizations/${orgId}/soft-delete`)
        .set('X-API-KEY', apiKey);
      expect(soft.status).toBe(201);
      expect(soft.body?.success?.organizationId).toBe(orgId);

      const list = await request(BASE_URL)
        .get('/auth/organizations')
        .query({ accountId })
        .set('X-API-KEY', apiKey);
      expect(list.status).toBe(200);
      const ids = (list.body?.success?.organizations ?? []).map(
        (o: { id: string }) => o.id,
      );
      expect(ids).not.toContain(orgId);
    });
  });

  describe('Leave (POST /auth/organizations/:id/leave)', () => {
    it('leaves an organization as Owner (solo → soft-delete org)', async () => {
      const { apiKey } = await freshApiKey();
      const name = uniqueId('leave-owner');
      const created = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name });
      expect(created.status).toBe(201);
      const orgId = created.body?.success?.id;
      expect(orgId).toBeDefined();

      const left = await request(BASE_URL)
        .post(`/auth/organizations/${orgId}/leave`)
        .set('X-API-KEY', apiKey);
      expect(left.status).toBe(201);
      expect(left.body?.success?.wasOwner).toBe(true);
      expect(left.body?.success?.organizationDeleted).toBe(true);
    });

    // TODO(#97 v2): blocks Owner leave when other active Members exist (409 TRANSFER_REQUIRED).
    // The backend IS wired (auth-service leaveOrganization → countOtherMembersByOrganization),
    // but the e2e helper `freshApiKey()` only creates the Owner; we'd need an additional
    // Member insert to exercise the TRANSFER_REQUIRED branch. Skip until v2 ships a
    // helper variant `freshApiKeyWithExtraMembers(n)` or `Member`-seed on demand.
    it.skip('blocks Owner leave when other active Members exist (409 TRANSFER_REQUIRED)', async () => {
      const { apiKey } = await freshApiKey();
      const name = uniqueId('leave-blocked');
      const created = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', apiKey)
        .send({ name });
      expect(created.status).toBe(201);
      const orgId = created.body?.success?.id;
      expect(orgId).toBeDefined();

      const blocked = await request(BASE_URL)
        .post(`/auth/organizations/${orgId}/leave`)
        .set('X-API-KEY', apiKey)
        .send({ otherMemberId: uniqueUuid() });
      expect(blocked.status).toBe(409);
      expect(blocked.body?.error?.code).toBe('TRANSFER_REQUIRED');
    });
  });
});
