import request from 'supertest';
import { freshApiKey, uniqueId, uniqueUuid } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('Member (e2e)', () => {
  describe('OrgRemoveMember guard', () => {
    let targetApiKey: string;
    let targetOrgId: string;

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
    });

    it('returns 403 when caller lacks OrgRemoveMember on DELETE /auth/members/:id', async () => {
      const intruder = await freshApiKey();

      const res = await request(BASE_URL)
        .delete(`/auth/members/${uniqueId('member')}`)
        .set('X-API-KEY', intruder.apiKey)
        .set('X-Org-Id', targetOrgId);

      expect(res.status).toBe(403);
    });
  });

  describe('OrgChangeRoles guard', () => {
    let targetApiKey: string;
    let targetOrgId: string;
    let targetRoleId: string;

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
    });

    it('returns 403 when caller lacks OrgChangeRoles on POST /auth/members', async () => {
      const intruder = await freshApiKey();

      const res = await request(BASE_URL)
        .post('/auth/members')
        .set('X-API-KEY', intruder.apiKey)
        .set('X-Org-Id', targetOrgId)
        .send({
          organizationId: targetOrgId,
          accountId: uniqueUuid(),
          roleId: targetRoleId,
        });

      expect(res.status).toBe(403);
    });

    it('returns 403 when caller lacks OrgChangeRoles on PATCH /auth/members/:id', async () => {
      const intruder = await freshApiKey();

      const res = await request(BASE_URL)
        .patch(`/auth/members/${uniqueId('member')}`)
        .set('X-API-KEY', intruder.apiKey)
        .set('X-Org-Id', targetOrgId)
        .send({ roleId: targetRoleId });

      expect(res.status).toBe(403);
    });
  });

  describe('Validation guard', () => {
    let adminApiKey: string;
    let orgId: string;
    let roleId: string;

    beforeAll(async () => {
      const admin = await freshApiKey();
      adminApiKey = admin.apiKey;

      const orgResponse = await request(BASE_URL)
        .post('/auth/organizations')
        .set('X-API-KEY', adminApiKey)
        .send({
          name: uniqueId('org'),
          description: 'Validation test organization',
        });
      expect(orgResponse.status).toBe(201);
      orgId = orgResponse.body.success?.id;
      expect(orgId).toBeDefined();

      const roleResponse = await request(BASE_URL)
        .post('/auth/customroles')
        .set('X-API-KEY', adminApiKey)
        .send({
          organizationId: orgId,
          name: uniqueId('role'),
          permissions: [],
        });
      expect(roleResponse.status).toBe(201);
      roleId = roleResponse.body.id ?? roleResponse.body.success?.id;
      expect(roleId).toBeDefined();
    });

    it('returns 400 when POST /auth/members body is missing accountId', async () => {
      const res = await request(BASE_URL)
        .post('/auth/members')
        .set('X-API-KEY', adminApiKey)
        .send({
          organizationId: orgId,
          roleId,
        });

      expect(res.status).toBe(400);
    });
  });

  describe('Auth guard', () => {
    it('returns 401 when DELETE /auth/members/:id is called without X-API-KEY', async () => {
      const res = await request(BASE_URL).delete(`/auth/members/${uniqueId('member')}`);

      expect(res.status).toBe(401);
    });
  });
});
