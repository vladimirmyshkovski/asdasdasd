import request from 'supertest';
import { signAs, uniqueId, resolveTestAccountId } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('Invitation (e2e)', () => {
  let ownerAuth: string;
  let userAuth: string;
  let orgId: string;
  let roleId: string;

  beforeAll(async () => {
    const ownerId = await resolveTestAccountId();
    ownerAuth = signAs(ownerId);
    userAuth = signAs(uniqueId('user'));

    const orgResponse = await request(BASE_URL)
      .post('/auth/organizations')
      .set('Authorization', ownerAuth)
      .send({ name: uniqueId('org'), description: 'Test organization' });
    expect(orgResponse.status).toBe(201);
    orgId = orgResponse.body.success?.id;
    expect(orgId).toBeDefined();

    const r = await request(BASE_URL)
      .post('/auth/customroles')
      .set('Authorization', ownerAuth)
      .send({ organizationId: orgId, name: uniqueId('role'), permissions: [] });
    expect(r.status).toBe(201);
    roleId = r.body.success?.id;
    expect(roleId).toBeDefined();
  });

  describe('POST /auth/invitations', () => {
    it('creates an invitation and returns 201', async () => {
      const response = await request(BASE_URL)
        .post('/auth/invitations')
        .set('Authorization', ownerAuth)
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
        .set('Authorization', ownerAuth)
        .query({ organizationId: orgId });
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });
  });

  describe('GET /auth/invitations/:id', () => {
    it('retrieves an invitation by id and returns 200', async () => {
      const createResponse = await request(BASE_URL)
        .post('/auth/invitations')
        .set('Authorization', ownerAuth)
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
        .set('Authorization', ownerAuth);
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success');
    });
  });

  describe('POST /auth/invitations/accept', () => {
    it('accepts an invitation and returns 200', async () => {
      const createResponse = await request(BASE_URL)
        .post('/auth/invitations')
        .set('Authorization', ownerAuth)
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
        .set('Authorization', userAuth)
        .send({ token });
      expect(acceptResponse.status).toBe(200);
      expect(acceptResponse.body).toHaveProperty('success');
    });
  });
});
