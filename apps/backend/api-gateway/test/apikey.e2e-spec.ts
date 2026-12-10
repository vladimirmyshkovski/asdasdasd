import request from 'supertest';
import {
  freshApiKey,
  freshApiKeyWithoutPermissions,
  signAs,
  uniqueId,
  uniqueUuid,
} from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

/**
 * API-key management is gated by the dedicated `ApiKeyManage` permission
 * (Task #203) instead of the broader `OrgChangeRoles`. These tests pin the
 * split: `ApiKeyManage` alone can create/list/revoke keys, and it does not
 * grant organization mutation.
 */
describe('API keys (e2e)', () => {
  let manage: { apiKey: string; accountId: string; organizationId: string };
  let noPerms: { accountId: string; organizationId: string };
  let keyId: string;

  beforeAll(async () => {
    manage = await freshApiKey({
      permissions: ['auth::Permission.ApiKeyManage'],
    });
    noPerms = await freshApiKeyWithoutPermissions();
  });

  it('allows create/list/revoke with ApiKeyManage only', async () => {
    const { accountId, organizationId } = manage;
    const authorization = signAs(accountId);

    const created = await request(BASE_URL)
      .post('/api-keys')
      .set('Authorization', authorization)
      .send({ name: uniqueId('key'), organizationId });

    expect(created.status).toBe(201);
    keyId = created.body.success?.id;
    expect(keyId).toBeDefined();

    const listed = await request(BASE_URL)
      .get('/api-keys')
      .query({ organizationId })
      .set('Authorization', authorization);

    expect(listed.status).toBe(200);
    const ids = (listed.body.success?.keys ?? []).map(
      (key: { id: string }) => key.id,
    );
    expect(ids).toContain(keyId);

    const revoked = await request(BASE_URL)
      .post(`/api-keys/${keyId}/revoke`)
      .set('Authorization', authorization)
      .send({ id: keyId, organizationId });

    expect(revoked.status).toBe(200);
  });

  it('returns 403 for create without ApiKeyManage', async () => {
    const response = await request(BASE_URL)
      .post('/api-keys')
      .set('Authorization', signAs(noPerms.accountId))
      .send({ name: uniqueId('nope'), organizationId: noPerms.organizationId });

    expect(response.status).toBe(403);
  });

  it('returns 403 for list without ApiKeyManage', async () => {
    const response = await request(BASE_URL)
      .get('/api-keys')
      .query({ organizationId: noPerms.organizationId })
      .set('Authorization', signAs(noPerms.accountId));

    expect(response.status).toBe(403);
  });

  it('returns 403 for revoke without ApiKeyManage', async () => {
    const id = uniqueUuid();

    const response = await request(BASE_URL)
      .post(`/api-keys/${id}/revoke`)
      .set('Authorization', signAs(noPerms.accountId))
      .send({ id, organizationId: noPerms.organizationId });

    expect(response.status).toBe(403);
  });

  it('does not let ApiKeyManage mutate the organization', async () => {
    const response = await request(BASE_URL)
      .patch(`/auth/organizations/${manage.organizationId}`)
      .set('X-API-KEY', manage.apiKey)
      .send({ name: uniqueId('nope'), description: 'nope' });

    expect(response.status).toBe(403);
  });
});
