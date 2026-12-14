import { dateOrderError, isoDateError } from './form.ts';
import test from 'node:test';
import assert from 'node:assert/strict';

test('accepts empty optional dates', () => {
  assert.equal(isoDateError('', 'start date'), undefined);
  assert.equal(dateOrderError('', ''), undefined);
});

test('accepts ISO 8601 datetimes with and without a zone', () => {
  assert.equal(isoDateError('2026-01-31T10:00:00.000Z', 'start date'), undefined);
  assert.equal(isoDateError('2026-01-31T10:00:00', 'start date'), undefined);
});

test('rejects date-only and unparseable values', () => {
  assert.ok(isoDateError('2026-01-31', 'start date'));
  assert.ok(isoDateError('tomorrow', 'start date'));
  assert.ok(isoDateError('2026-01-31T25:00:00Z', 'start date'));
});

test('rejects an inverted range only when both dates are valid', () => {
  assert.equal(
    dateOrderError('2026-02-01T10:00:00Z', '2026-01-31T10:00:00Z'),
    'The end date cannot be before the start date.',
  );
  assert.equal(
    dateOrderError('2026-01-31T10:00:00Z', '2026-02-01T10:00:00Z'),
    undefined,
  );
});
