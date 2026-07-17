import request from 'supertest';
import { freshApiKey, uniqueId } from './helpers';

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
});
