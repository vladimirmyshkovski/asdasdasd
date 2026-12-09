import { publicationJobId, scheduleDelayMs } from './scheduling';

describe('scheduleDelayMs', () => {
  const now = Date.UTC(2026, 11, 9, 12, 0, 0, 500);

  it('uses the full date difference, not the millisecond component', () => {
    const target = new Date(now + 24 * 60 * 60 * 1000 + 250);
    expect(scheduleDelayMs(target, now)).toBe(24 * 60 * 60 * 1000 + 250);
  });

  it('clamps past dates to zero', () => {
    expect(scheduleDelayMs(new Date(now - 60_000), now)).toBe(0);
  });

  it('accepts ISO strings and epoch milliseconds', () => {
    expect(scheduleDelayMs(new Date(now + 1_000).toISOString(), now)).toBe(
      1_000,
    );
    expect(scheduleDelayMs(now + 2_000, now)).toBe(2_000);
  });
});

describe('publicationJobId', () => {
  it('names jobs per kind, organization and publication', () => {
    expect(publicationJobId('publish', 'org', 'pub')).toBe('publish:org:pub');
    expect(publicationJobId('unpublish', 'org', 'pub')).toBe(
      'unpublish:org:pub',
    );
  });
});
