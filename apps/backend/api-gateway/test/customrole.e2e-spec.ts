import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, getTestToken } from './test-app';

describe('CustomRoleController (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    app = await createTestApp();
    token = getTestToken(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /auth/customroles', () => {
    it('returns 401 without JWT', () => {
      return request(app.getHttpServer())
        .get('/auth/customroles')
        .expect(401);
    });

    it('returns 502 when gRPC auth-service is reachable but customrole service fails', () => {
      return request(app.getHttpServer())
        .get('/auth/customroles')
        .query({ organizationId: '00000000-0000-0000-0000-000000000001' })
        .set('Authorization', `Bearer ${token}`)
        .expect(502);
    });
  });

  describe('GET /auth/customroles/:id', () => {
    it('returns 404 for non-existent role (public)', () => {
      return request(app.getHttpServer())
        .get('/auth/customroles/00000000-0000-0000-0000-000000009999')
        .expect(404);
    });
  });

  describe('POST /auth/customroles', () => {
    it('returns 401 without JWT', () => {
      return request(app.getHttpServer())
        .post('/auth/customroles')
        .send({ organizationId: '00000000-0000-0000-0000-000000000001', name: 'test' })
        .expect(401);
    });
  });
});
