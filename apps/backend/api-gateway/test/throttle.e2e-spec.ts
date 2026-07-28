import request from 'supertest';
import { apiKeyAuth, uniqueId, uniqueUuid } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('CMS Throttle (e2e)', () => {
  it('VERIFIES REST THROTTLE: 25 plan creates all return 201 (default ThrottlerGuard, 100/60s global limit per endpoint, KNOWN_ISSUES #13 fix)', async () => {
    const channelId = uniqueUuid();
    const statuses: number[] = [];

    for (let i = 0; i < 25; i++) {
      // eslint-disable-next-line no-await-in-loop
      const response = await request(BASE_URL)
        .post('/plans/create')
        .set('X-API-KEY', apiKeyAuth())
        .send({ channelId, name: uniqueId(`throttle-${i}`) });
      statuses.push(response.status);
    }

    expect(statuses.every((s) => s === 201)).toBe(true);
  }, 90_000);
});
