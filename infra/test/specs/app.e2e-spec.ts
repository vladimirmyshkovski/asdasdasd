import request from 'supertest';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('App (healthcheck)', () => {
  it('GET /health should return 200', async () => {
    const res = await request(BASE_URL).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
