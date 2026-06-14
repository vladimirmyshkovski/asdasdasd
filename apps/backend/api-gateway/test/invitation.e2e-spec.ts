import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, getTestToken } from './test-app';

describe('InvitationController (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    app = await createTestApp();
    token = getTestToken(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /auth/invitations', () => {
    it('returns 401 without JWT', () => {
      return request(app.getHttpServer())
        .get('/auth/invitations')
        .expect(401);
    });

    it('returns 502 when gRPC auth-service is reachable but invitation service fails', () => {
      return request(app.getHttpServer())
        .get('/auth/invitations')
        .query({ organizationId: '00000000-0000-0000-0000-000000000001' })
        .set('Authorization', `Bearer ${token}`)
        .expect(502);
    });
  });

  describe('GET /auth/invitations/by-token/:token (public)', () => {
    it('returns 404 for non-existent token', () => {
      return request(app.getHttpServer())
        .get('/auth/invitations/by-token/nonexistent-token')
        .expect(404);
    });
  });

  describe('GET /auth/invitations/:id (public)', () => {
    it('returns 404 for non-existent invitation', () => {
      return request(app.getHttpServer())
        .get('/auth/invitations/00000000-0000-0000-0000-000000009999')
        .expect(404);
    });
  });

  describe('POST /auth/invitations/accept', () => {
    it('returns 502 when service fails', () => {
      return request(app.getHttpServer())
        .post('/auth/invitations/accept')
        .send({ token: 'test-token' })
        .set('Authorization', `Bearer ${token}`)
        .expect(502);
    });
  });
});
