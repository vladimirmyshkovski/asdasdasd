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

  // T1-AS-6: mutations must be scoped to the resource organization and
  // must persist, not just return 200.

  it('rejects changing a member role in another organization', async () => {
    const members = await request(BASE_URL)
      .get(`/auth/members?organizationId=${orgB.organizationId}`)
      .set('X-API-KEY', orgB.apiKey);
    expect(members.status).toBe(200);
    const memberId = members.body.success.members[0].id;

    const response = await request(BASE_URL)
      .patch(`/auth/members/${memberId}`)
      .set('X-API-KEY', orgA.apiKey)
      .send({ roleId: orgA.roleId });
    expect(response.status).toBe(403);

    const after = await request(BASE_URL)
      .get(`/auth/members?organizationId=${orgB.organizationId}`)
      .set('X-API-KEY', orgB.apiKey);
    expect(after.body.success.members[0].roleId).toBe(orgB.roleId);
  });

  it('rejects deleting a member of another organization', async () => {
    const members = await request(BASE_URL)
      .get(`/auth/members?organizationId=${orgB.organizationId}`)
      .set('X-API-KEY', orgB.apiKey);
    const memberId = members.body.success.members[0].id;

    const response = await request(BASE_URL)
      .delete(`/auth/members/${memberId}`)
      .set('X-API-KEY', orgA.apiKey);
    expect(response.status).toBe(403);

    const after = await request(BASE_URL)
      .get(`/auth/members?organizationId=${orgB.organizationId}`)
      .set('X-API-KEY', orgB.apiKey);
    expect(after.body.success.members).toHaveLength(1);
  });

  it('rejects reading a member without auth (401)', async () => {
    const members = await request(BASE_URL)
      .get(`/auth/members?organizationId=${orgB.organizationId}`)
      .set('X-API-KEY', orgB.apiKey);
    const memberId = members.body.success.members[0].id;

    const response = await request(BASE_URL).get(`/auth/members/${memberId}`);
    expect(response.status).toBe(401);
  });

  it('hides a member from another organization (404)', async () => {
    const members = await request(BASE_URL)
      .get(`/auth/members?organizationId=${orgB.organizationId}`)
      .set('X-API-KEY', orgB.apiKey);
    const memberId = members.body.success.members[0].id;

    const own = await request(BASE_URL)
      .get(`/auth/members/${memberId}`)
      .set('X-API-KEY', orgB.apiKey);
    expect(own.status).toBe(200);

    const foreign = await request(BASE_URL)
      .get(`/auth/members/${memberId}`)
      .set('X-API-KEY', orgA.apiKey);
    expect(foreign.status).toBe(404);
  });

  it('rejects updating and deleting another organization team', async () => {
    const created = await request(BASE_URL)
      .post('/auth/teams')
      .set('X-API-KEY', orgB.apiKey)
      .send({ organizationId: orgB.organizationId, name: uniqueId('team') });
    expect(created.status).toBe(201);
    const teamId = created.body.success.id;

    const patch = await request(BASE_URL)
      .patch(`/auth/teams/${teamId}`)
      .set('X-API-KEY', orgA.apiKey)
      .send({ name: 'hijacked' });
    expect(patch.status).toBe(403);

    const del = await request(BASE_URL)
      .delete(`/auth/teams/${teamId}`)
      .set('X-API-KEY', orgA.apiKey);
    expect(del.status).toBe(403);

    const still = await request(BASE_URL).get(`/auth/teams/${teamId}`);
    expect(still.status).toBe(200);
    expect(still.body.success.name).toBe(created.body.success.name);
  });

  it('rejects updating and deleting another organization role', async () => {
    const patch = await request(BASE_URL)
      .patch(`/auth/customroles/${orgB.roleId}`)
      .set('X-API-KEY', orgA.apiKey)
      .send({ name: 'hijacked' });
    expect(patch.status).toBe(403);

    const del = await request(BASE_URL)
      .delete(`/auth/customroles/${orgB.roleId}`)
      .set('X-API-KEY', orgA.apiKey);
    expect(del.status).toBe(403);

    const still = await request(BASE_URL).get(
      `/auth/customroles/${orgB.roleId}`,
    );
    expect(still.status).toBe(200);
    expect(still.body.success.name).toBe('Owner');
  });

  it('rejects revoking an invitation of another organization', async () => {
    const created = await request(BASE_URL)
      .post('/auth/invitations')
      .set('X-API-KEY', orgB.apiKey)
      .send({
        email: `${uniqueId('invitee')}@example.com`,
        organizationId: orgB.organizationId,
        roleId: orgB.roleId,
      });
    expect(created.status).toBe(201);
    const invitationId = created.body.success.id;

    const response = await request(BASE_URL)
      .delete(`/auth/invitations/${invitationId}`)
      .set('X-API-KEY', orgA.apiKey);
    expect(response.status).toBe(403);

    const still = await request(BASE_URL)
      .get(`/auth/invitations/${invitationId}`)
      .set('X-API-KEY', orgB.apiKey);
    expect(still.status).toBe(200);
  });

  it('persists a member role change', async () => {
    const org = await freshApiKey();
    const role = await request(BASE_URL)
      .post('/auth/customroles')
      .set('X-API-KEY', org.apiKey)
      .send({
        organizationId: org.organizationId,
        name: uniqueId('role'),
        permissions: ['CmsPostRead'],
      });
    expect(role.status).toBe(201);
    const newRoleId = role.body.success.id;

    const members = await request(BASE_URL)
      .get(`/auth/members?organizationId=${org.organizationId}`)
      .set('X-API-KEY', org.apiKey);
    const memberId = members.body.success.members[0].id;

    const patch = await request(BASE_URL)
      .patch(`/auth/members/${memberId}`)
      .set('X-API-KEY', org.apiKey)
      .send({ roleId: newRoleId });
    expect(patch.status).toBe(200);
    expect(patch.body.success.roleId).toBe(newRoleId);

    const after = await request(BASE_URL)
      .get(`/auth/members?organizationId=${org.organizationId}`)
      .set('X-API-KEY', org.apiKey);
    expect(after.body.success.members[0].roleId).toBe(newRoleId);
  });

  it('persists a member removal', async () => {
    const org = await freshApiKey();
    const members = await request(BASE_URL)
      .get(`/auth/members?organizationId=${org.organizationId}`)
      .set('X-API-KEY', org.apiKey);
    const memberId = members.body.success.members[0].id;

    const response = await request(BASE_URL)
      .delete(`/auth/members/${memberId}`)
      .set('X-API-KEY', org.apiKey);
    expect(response.status).toBe(200);

    const after = await request(BASE_URL)
      .get(`/auth/members?organizationId=${org.organizationId}`)
      .set('X-API-KEY', org.apiKey);
    expect(after.body.success.total).toBe(0);
  });

  it('persists a role rename without dropping permissions', async () => {
    const org = await freshApiKey();
    const created = await request(BASE_URL)
      .post('/auth/customroles')
      .set('X-API-KEY', org.apiKey)
      .send({
        organizationId: org.organizationId,
        name: 'Renamable',
        permissions: ['CmsPostRead'],
      });
    const roleId = created.body.success.id;

    const patch = await request(BASE_URL)
      .patch(`/auth/customroles/${roleId}`)
      .set('X-API-KEY', org.apiKey)
      .send({ name: 'Renamed' });
    expect(patch.status).toBe(200);
    expect(patch.body.success.name).toBe('Renamed');
    expect(patch.body.success.permissions).toEqual(['CmsPostRead']);

    const del = await request(BASE_URL)
      .delete(`/auth/customroles/${roleId}`)
      .set('X-API-KEY', org.apiKey);
    expect(del.status).toBe(200);

    const gone = await request(BASE_URL).get(`/auth/customroles/${roleId}`);
    expect(gone.status).toBe(404);
  });

  it('refuses to delete a role that is still assigned', async () => {
    const org = await freshApiKey();
    const response = await request(BASE_URL)
      .delete(`/auth/customroles/${org.roleId}`)
      .set('X-API-KEY', org.apiKey);
    expect(response.status).toBe(400);
  });

  it('persists a team rename and removal', async () => {
    const org = await freshApiKey();
    const created = await request(BASE_URL)
      .post('/auth/teams')
      .set('X-API-KEY', org.apiKey)
      .send({
        organizationId: org.organizationId,
        name: 'Team One',
        slug: uniqueId('team-one'),
      });
    expect(created.status).toBe(201);
    const teamId = created.body.success.id;

    const patch = await request(BASE_URL)
      .patch(`/auth/teams/${teamId}`)
      .set('X-API-KEY', org.apiKey)
      .send({ name: 'Team Renamed' });
    expect(patch.status).toBe(200);
    expect(patch.body.success.name).toBe('Team Renamed');

    const get = await request(BASE_URL).get(`/auth/teams/${teamId}`);
    expect(get.body.success.name).toBe('Team Renamed');

    const del = await request(BASE_URL)
      .delete(`/auth/teams/${teamId}`)
      .set('X-API-KEY', org.apiKey);
    expect(del.status).toBe(200);

    const gone = await request(BASE_URL).get(`/auth/teams/${teamId}`);
    expect(gone.status).toBe(404);
  });

  it('persists an invitation revocation', async () => {
    const org = await freshApiKey();
    const created = await request(BASE_URL)
      .post('/auth/invitations')
      .set('X-API-KEY', org.apiKey)
      .send({
        email: `${uniqueId('invitee')}@example.com`,
        organizationId: org.organizationId,
        roleId: org.roleId,
      });
    expect(created.status).toBe(201);
    const invitationId = created.body.success.id;

    const response = await request(BASE_URL)
      .delete(`/auth/invitations/${invitationId}`)
      .set('X-API-KEY', org.apiKey);
    expect(response.status).toBe(200);

    const gone = await request(BASE_URL)
      .get(`/auth/invitations/${invitationId}`)
      .set('X-API-KEY', org.apiKey);
    expect(gone.status).toBe(404);
  });

  it('reports account update as unimplemented', async () => {
    const response = await request(BASE_URL)
      .patch('/auth/account')
      .set('Authorization', signAs())
      .send({ name: 'nobody' });
    expect(response.status).toBe(501);
  });
});
