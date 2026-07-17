import request from 'supertest';
import { apiKeyAuth, freshApiKey, uniqueId } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

// TODO: Unskip when JWT/GraphQL auth path is restored for invitation acceptance flow
describe.skip('Invitation (e2e)', () => {
  let orgId: string;
  let roleId: string;

  beforeAll(async () => {
    const orgResponse = await request(BASE_URL)
      .post('/auth/organizations')
      .set('X-API-KEY', apiKeyAuth())
      .send({ name: uniqueId('org'), description: 'Test organization' });
    expect(orgResponse.status).toBe(201);
    orgId = orgResponse.body.success?.id;
    expect(orgId).toBeDefined();

    const r = await request(BASE_URL)
      .post('/auth/customroles')
      .set('X-API-KEY', apiKeyAuth())
      .send({ organizationId: orgId, name: uniqueId('role'), permissions: [] });
    expect(r.status).toBe(201);
    roleId = r.body.success?.id;
    expect(roleId).toBeDefined();
  });

  describe('POST /auth/invitations', () => {
    it('creates an invitation and returns 201', async () => {
      const response = await request(BASE_URL)
        .post('/auth/invitations')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          organizationId: orgId,
          email: `${uniqueId('inv')}@example.com`,
          roleId: roleId,
        });
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success');
      expect(response.body.success).toHaveProperty('id');
      expect(response.body.success).toHaveProperty('token');
    });
  });

  describe('GET /auth/invitations (list)', () => {
    it('lists invitations by organization and returns 200', async () => {
      const response = await request(BASE_URL)
        .get('/auth/invitations')
        .set('X-API-KEY', apiKeyAuth())
        .query({ organizationId: orgId });
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });
  });

  describe('GET /auth/invitations/:id', () => {
    it('retrieves an invitation by id and returns 200', async () => {
      const createResponse = await request(BASE_URL)
        .post('/auth/invitations')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          organizationId: orgId,
          email: `${uniqueId('inv')}@example.com`,
          roleId: roleId,
        });
      expect(createResponse.status).toBe(201);
      const invitationId = createResponse.body.success?.id;
      expect(invitationId).toBeDefined();

      const response = await request(BASE_URL)
        .get(`/auth/invitations/${invitationId}`)
        .set('X-API-KEY', apiKeyAuth());
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });
  });

  describe('POST /auth/invitations/accept', () => {
    it('accepts an invitation and returns 200', async () => {
      const createResponse = await request(BASE_URL)
        .post('/auth/invitations')
        .set('X-API-KEY', apiKeyAuth())
        .send({
          organizationId: orgId,
          email: `${uniqueId('inv')}@example.com`,
          roleId: roleId,
        });
      expect(createResponse.status).toBe(201);
      const token = createResponse.body.success?.token;
      expect(token).toBeDefined();

      const acceptResponse = await request(BASE_URL)
        .post('/auth/invitations/accept')
        .set('X-API-KEY', apiKeyAuth('user'))
        .send({ token });
      expect(acceptResponse.status).toBe(200);
      expect(acceptResponse.body).toHaveProperty('success');
    });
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
