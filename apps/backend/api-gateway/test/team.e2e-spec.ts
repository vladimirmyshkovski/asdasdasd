import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, getTestToken } from './test-app';

describe('TeamController (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    app = await createTestApp();
    token = getTestToken(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /auth/teams', () => {
    it('returns 401 without JWT', () => {
      return request(app.getHttpServer())
        .get('/auth/teams')
        .expect(401);
    });

    it('returns 502 when gRPC auth-service fails', () => {
      return request(app.getHttpServer())
        .get('/auth/teams')
        .query({ organizationId: '00000000-0000-0000-0000-000000000001' })
        .set('Authorization', `Bearer ${token}`)
        .expect(502);
    });
  });

  describe('GET /auth/teams/:id (public)', () => {
    it('returns 404 for non-existent team', () => {
      return request(app.getHttpServer())
        .get('/auth/teams/00000000-0000-0000-0000-000000009999')
        .expect(404);
    });
  });

  describe('POST /auth/teams', () => {
    it('returns 401 without JWT', () => {
      return request(app.getHttpServer())
        .post('/auth/teams')
        .send({ organizationId: '00000000-0000-0000-0000-000000000001', name: 'Test Team' })
        .expect(401);
    });
  });
});
