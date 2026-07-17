import request from 'supertest';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('Auth guard (e2e)', () => {
  describe('POST /auth/customroles', () => {
    it('returns 401 when X-API-KEY header is missing', async () => {
      const res = await request(BASE_URL)
        .post('/auth/customroles')
        .send({
          organizationId: '00000000-0000-0000-0000-000000000000',
          name: 'rogue',
          permissions: [],
        });

      expect(res.status).toBe(401);
    });
  });

  describe('POST /auth/organizations', () => {
    it('returns 401 when X-API-KEY header is missing', async () => {
      const res = await request(BASE_URL)
        .post('/auth/organizations')
        .send({
          name: 'rogue',
          description: 'rogue',
        });

      expect(res.status).toBe(401);
    });
  });
});