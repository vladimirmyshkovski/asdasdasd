import { execFileSync } from 'child_process';
import request from 'supertest';
import { freshApiKey, signAs, uniqueId } from './helpers';
import type { FreshApiKey } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';
const AUTH_GEL_DSN =
  process.env.AUTH_GEL_DSN ||
  'gel://edgedb:secret@localhost:5656/auth?tls_security=insecure';

function seedExpiredInvitation(
  organizationId: string,
  roleId: string,
  token: string,
): void {
  execFileSync(
    'gel',
    [
      '--no-cli-update-check',
      '--dsn',
      AUTH_GEL_DSN,
      'query',
      `INSERT auth::Invitation {
        email := 'expired@example.com',
        organization := (SELECT auth::Organization FILTER .id = <uuid>'${organizationId}'),
        role := (SELECT auth::CustomRole FILTER .id = <uuid>'${roleId}'),
        token := '${token}',
        expiresAt := datetime_current() - <duration>'1 hour'
      }`,
    ],
    { encoding: 'utf-8' },
  );
}

describe('Invitation (e2e)', () => {
  let owner: FreshApiKey;
  let invitee: FreshApiKey;
  let invitationId: string;
  let token: string;

  beforeAll(async () => {
    [owner, invitee] = await Promise.all([freshApiKey(), freshApiKey()]);

    const created = await request(BASE_URL)
      .post('/auth/invitations')
      .set('X-API-KEY', owner.apiKey)
      .send({
        organizationId: owner.organizationId,
        email: `${uniqueId('inv')}@example.com`,
        roleId: owner.roleId,
      });
    expect(created.status).toBe(201);
    invitationId = created.body.success.id;
    token = created.body.success.token;
    expect(token).toBeDefined();
  }, 90_000);

  it('lists invitations by organization and returns 200', async () => {
    const response = await request(BASE_URL)
      .get('/auth/invitations')
      .set('X-API-KEY', owner.apiKey)
      .query({ organizationId: owner.organizationId });
    expect(response.status).toBe(200);
    expect(response.body.success.invitations).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: invitationId })]),
    );
  });

  it('rejects retrieving an invitation by id without auth (401)', async () => {
    const response = await request(BASE_URL).get(
      `/auth/invitations/${invitationId}`,
    );
    expect(response.status).toBe(401);
  });

  it('retrieves an invitation by id for the owning organization', async () => {
    const response = await request(BASE_URL)
      .get(`/auth/invitations/${invitationId}`)
      .set('X-API-KEY', owner.apiKey);
    expect(response.status).toBe(200);
    expect(response.body.success.id).toBe(invitationId);
  });

  it('hides an invitation from another organization (404)', async () => {
    const response = await request(BASE_URL)
      .get(`/auth/invitations/${invitationId}`)
      .set('X-API-KEY', invitee.apiKey);
    expect(response.status).toBe(404);
  });

  it('rejects accepting without a JWT (401)', async () => {
    const response = await request(BASE_URL)
      .post('/auth/invitations/accept')
      .send({ token });
    expect(response.status).toBe(401);
  });

  it('accepts the invitation and joins the caller to the organization', async () => {
    const response = await request(BASE_URL)
      .post('/auth/invitations/accept')
      .set('Authorization', signAs(invitee.accountId))
      .send({ token });

    expect(response.status).toBe(200);
    expect(response.body.success.organizationId).toBe(owner.organizationId);
    expect(response.body.success.roleId).toBe(owner.roleId);

    const members = await request(BASE_URL)
      .get('/auth/members')
      .set('X-API-KEY', owner.apiKey)
      .query({ organizationId: owner.organizationId });
    expect(members.status).toBe(200);
    expect(members.body.success.members).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ accountId: invitee.accountId }),
      ]),
    );
  });

  it('rejects a second accept with 409', async () => {
    const response = await request(BASE_URL)
      .post('/auth/invitations/accept')
      .set('Authorization', signAs(invitee.accountId))
      .send({ token });
    expect(response.status).toBe(409);
  });

  it('rejects an expired invitation with 410', async () => {
    const expiredToken = uniqueId('expired-token');
    seedExpiredInvitation(owner.organizationId, owner.roleId, expiredToken);

    const response = await request(BASE_URL)
      .post('/auth/invitations/accept')
      .set('Authorization', signAs(invitee.accountId))
      .send({ token: expiredToken });

    expect(response.status).toBe(410);
  });
});

describe('OrgInvite guard', () => {
  let targetApiKey: string;
  let targetOrgId: string;
  let targetRoleId: string;
  let targetInvitationId: string;

  beforeAll(async () => {
    const admin = await freshApiKey();
    targetApiKey = admin.apiKey;

    const orgResponse = await request(BASE_URL)
      .post('/auth/organizations')
      .set('X-API-KEY', targetApiKey)
      .send({
        name: uniqueId('org'),
        description: 'Guard negative test organization',
      });
    expect(orgResponse.status).toBe(201);
    targetOrgId = orgResponse.body.success?.id;
    expect(targetOrgId).toBeDefined();

    const roleResponse = await request(BASE_URL)
      .post('/auth/customroles')
      .set('X-API-KEY', targetApiKey)
      .send({
        organizationId: targetOrgId,
        name: uniqueId('role'),
        permissions: [],
      });
    expect(roleResponse.status).toBe(201);
    targetRoleId = roleResponse.body.id ?? roleResponse.body.success?.id;
    expect(targetRoleId).toBeDefined();

    const invitationResponse = await request(BASE_URL)
      .post('/auth/invitations')
      .set('X-API-KEY', targetApiKey)
      .send({
        organizationId: targetOrgId,
        email: `${uniqueId('inv')}@example.com`,
        roleId: targetRoleId,
      });
    expect(invitationResponse.status).toBe(201);
    targetInvitationId = invitationResponse.body.success?.id;
    expect(targetInvitationId).toBeDefined();
  });

  it('returns 403 when caller lacks OrgInvite on DELETE /auth/invitations/:id', async () => {
    const intruder = await freshApiKey();

    const res = await request(BASE_URL)
      .delete(`/auth/invitations/${targetInvitationId}`)
      .set('X-API-KEY', intruder.apiKey)
      .set('X-Org-Id', targetOrgId);

    expect(res.status).toBe(403);
  });
});
