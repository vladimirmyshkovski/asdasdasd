import request from 'supertest';
import { signAs, uniqueId, resolveTestAccountId } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('Team (e2e)', () => {
  let auth: string;
  let orgId: string;

  beforeAll(async () => {
    const accountId = await resolveTestAccountId();
    auth = signAs(accountId);

    const orgName = uniqueId('org');
    const orgResponse = await request(BASE_URL)
      .post('/auth/organizations')
      .set('Authorization', auth)
      .send({ name: orgName, description: 'Test organization for team tests' });

    expect(orgResponse.status).toBe(201);
    orgId = orgResponse.body.success?.id;
    expect(orgId).toBeDefined();
  });

  describe('POST /auth/teams', () => {
    it('creates a team and returns 201', async () => {
      const teamName = uniqueId('team');
      const response = await request(BASE_URL)
        .post('/auth/teams')
        .set('Authorization', auth)
        .send({ organizationId: orgId, name: teamName });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success');
    });
  });

  describe('GET /auth/teams/:id', () => {
    it('retrieves a team by id and returns 200', async () => {
      const teamName = uniqueId('team');
      const createResponse = await request(BASE_URL)
        .post('/auth/teams')
        .set('Authorization', auth)
        .send({ organizationId: orgId, name: teamName });

      expect(createResponse.status).toBe(201);
      const teamId = createResponse.body.success?.id;
      expect(teamId).toBeDefined();

      const response = await request(BASE_URL)
        .get(`/auth/teams/${teamId}`)
        .set('Authorization', auth);

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /auth/teams/:id', () => {
    it('updates a team and returns 200', async () => {
      const teamName = uniqueId('team');
      const createResponse = await request(BASE_URL)
        .post('/auth/teams')
        .set('Authorization', auth)
        .send({ organizationId: orgId, name: teamName });

      expect(createResponse.status).toBe(201);
      const teamId = createResponse.body.success?.id;
      expect(teamId).toBeDefined();

      const response = await request(BASE_URL)
        .patch(`/auth/teams/${teamId}`)
        .set('Authorization', auth)
        .send({ name: `${teamName}-updated` });

      expect(response.status).toBe(200);
    });
  });

  describe('GET /auth/teams', () => {
    it('lists teams for organization and returns 200', async () => {
      const response = await request(BASE_URL)
        .get('/auth/teams')
        .set('Authorization', auth)
        .query({ organizationId: orgId });

      expect(response.status).toBe(200);
    });
  });

  describe('DELETE /auth/teams/:id', () => {
    it('deletes a team and returns 200', async () => {
      const teamName = uniqueId('team');
      const createResponse = await request(BASE_URL)
        .post('/auth/teams')
        .set('Authorization', auth)
        .send({ organizationId: orgId, name: teamName });

      expect(createResponse.status).toBe(201);
      const teamId = createResponse.body.success?.id;
      expect(teamId).toBeDefined();

      const response = await request(BASE_URL)
        .delete(`/auth/teams/${teamId}`)
        .set('Authorization', auth);

      expect(response.status).toBe(200);
    });
  });
});
