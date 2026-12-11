import { CmsServiceError } from '@kvads/common-module';
import {
  PUBLICATION_STATUSES,
  assertDateRange,
  parseIsoDate,
  parsePublicationStatus,
  requirePublicationStatus,
} from './validation';

function expectCode(fn: () => unknown, code: string): void {
  try {
    fn();
    throw new Error('expected CmsServiceError');
  } catch (error) {
    expect(error).toBeInstanceOf(CmsServiceError);
    expect((error as CmsServiceError).code).toBe(code);
  }
}

describe('cms payload validation', () => {
  it('accepts every ESDL publication status', () => {
    for (const status of PUBLICATION_STATUSES) {
      expect(parsePublicationStatus(status)).toBe(status);
    }
  });

  it('rejects an unknown status with INVALID_STATUS', () => {
    expectCode(() => parsePublicationStatus('Bogus'), 'INVALID_STATUS');
  });

  it('falls back for an empty status and requires one on update', () => {
    expect(parsePublicationStatus(undefined, 'Created')).toBe('Created');
    expectCode(() => requirePublicationStatus(undefined), 'INVALID_STATUS');
  });

  it('parses an ISO date and rejects a malformed one per field', () => {
    expect(
      parseIsoDate('2026-07-05T10:00:00.000Z', 'start')?.toISOString(),
    ).toBe('2026-07-05T10:00:00.000Z');
    expect(parseIsoDate('', 'start')).toBeUndefined();
    expectCode(() => parseIsoDate('not-a-date', 'start'), 'INVALID_START_DATE');
    expectCode(() => parseIsoDate('not-a-date', 'end'), 'INVALID_END_DATE');
    expectCode(() => parseIsoDate('2026-07-05', 'start'), 'INVALID_START_DATE');
  });

  it('rejects an inverted range before it reaches EdgeQL', () => {
    expect(() =>
      assertDateRange('2026-07-12T10:00:00.000Z', '2026-07-05T10:00:00.000Z'),
    ).toThrow(CmsServiceError);
    expect(() =>
      assertDateRange('2026-07-05T10:00:00.000Z', '2026-07-12T10:00:00.000Z'),
    ).not.toThrow();
  });
});
