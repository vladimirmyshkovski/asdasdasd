import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, getTestToken } from './test-app';

describe('OrganizationController (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    app = await createTestApp();
    token = getTestToken(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /auth/organizations', () => {
    it('returns 502 when gRPC auth-service fails', () => {
      return request(app.getHttpServer())
        .get('/auth/organizations')
        .query({ accountId: '00000000-0000-0000-0000-000000000001' })
        .expect(502);
    });
  });

  describe('GET /auth/organizations/:id', () => {
    it('returns 404 for non-existent organization', () => {
      return request(app.getHttpServer())
        .get('/auth/organizations/00000000-0000-0000-0000-000000009999')
        .expect(404);
    });
  });

  describe('GET /auth/organizations/check-permission', () => {
    it('returns 502 when service fails', () => {
      return request(app.getHttpServer())
        .get('/auth/organizations/check-permission')
        .query({
          accountId: '00000000-0000-0000-0000-000000000001',
          organizationId: '00000000-0000-0000-0000-000000000001',
          permission: 'read',
        })
        .expect(502);
    });
  });

  describe('POST /auth/organizations', () => {
    it('returns 502 when gRPC auth-service fails', () => {
      return request(app.getHttpServer())
        .post('/auth/organizations')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Test Org' })
        .expect(502);
    });
  });
});
