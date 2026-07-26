import request from 'supertest';
import { apiKeyAuth, uniqueId, uniqueUuid } from './helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('CMS Throttle (e2e)', () => {
  it('VERIFIES THROTTLE: 25 plan creates return first 20 as 201 and next 5 as 429 (GqlThrottlerGuard fix TASKS/117)', async () => {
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

    expect(statuses.slice(0, 20).every((s) => s === 201)).toBe(true);
    expect(statuses.slice(20).every((s) => s === 429)).toBe(true);
  }, 90_000);
});
