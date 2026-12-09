import request from 'supertest';
import { freshApiKey, signAs, uniqueId } from './helpers';
import type { FreshApiKey } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

// Regression cover for T1-AS-1..3: a caller authenticated in org A must not
// be able to write to org B via body/path org ids, even when its role carries
// Owner in org A.
describe('Auth cross-tenant isolation (e2e)', () => {
  let orgA: FreshApiKey;
  let orgB: FreshApiKey;

  beforeAll(async () => {
    [orgA, orgB] = await Promise.all([freshApiKey(), freshApiKey()]);
  }, 60_000);

  it('rejects adding a member to another organization', async () => {
    const response = await request(BASE_URL)
      .post('/auth/members')
      .set('X-API-KEY', orgA.apiKey)
      .send({
        organizationId: orgB.organizationId,
        accountId: orgB.accountId,
        roleId: orgA.roleId,
      });

    expect(response.status).toBe(403);
  });

  it('rejects renaming another organization', async () => {
    const response = await request(BASE_URL)
      .patch(`/auth/organizations/${orgB.organizationId}`)
      .set('X-API-KEY', orgA.apiKey)
      .send({ name: uniqueId('hijacked'), description: 'hijacked' });

    expect(response.status).toBe(403);
  });

  it('rejects soft-deleting another organization', async () => {
    const response = await request(BASE_URL)
      .post(`/auth/organizations/${orgB.organizationId}/soft-delete`)
      .set('X-API-KEY', orgA.apiKey);

    expect(response.status).toBe(403);
  });

  it('rejects hard-deleting another organization and keeps it intact', async () => {
    const before = await request(BASE_URL)
      .get(`/auth/organizations/${orgB.organizationId}`)
      .set('X-API-KEY', orgB.apiKey);
    expect(before.status).toBe(200);
    const originalName = before.body.success.name;

    const response = await request(BASE_URL)
      .delete(`/auth/organizations/${orgB.organizationId}`)
      .set('X-API-KEY', orgA.apiKey);
    expect(response.status).toBe(403);

    const after = await request(BASE_URL)
      .get(`/auth/organizations/${orgB.organizationId}`)
      .set('X-API-KEY', orgB.apiKey);
    expect(after.status).toBe(200);
    expect(after.body.success.name).toBe(originalName);
  });

  it('rejects minting an API key for another organization', async () => {
    const response = await request(BASE_URL)
      .post('/api-keys')
      .set('Authorization', signAs(orgA.accountId))
      .send({ name: 'cross-tenant-key', organizationId: orgB.organizationId });

    expect(response.status).toBe(403);
  });

  it('allows adding a member to the caller own organization', async () => {
    const response = await request(BASE_URL)
      .post('/auth/members')
      .set('X-API-KEY', orgA.apiKey)
      .send({
        organizationId: orgA.organizationId,
        accountId: orgB.accountId,
        roleId: orgA.roleId,
      });

    expect(response.status).toBe(201);
    expect(response.body.success.organizationId).toBe(orgA.organizationId);
  });

  it('allows minting an API key for the caller own organization', async () => {
    const response = await request(BASE_URL)
      .post('/api-keys')
      .set('Authorization', signAs(orgA.accountId))
      .send({ name: 'own-org-key', organizationId: orgA.organizationId });

    expect(response.status).toBe(201);
    expect(response.body.success.plaintextKey).toMatch(/^kvads_/);
  });
});
