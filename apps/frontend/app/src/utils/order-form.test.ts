import test from 'node:test';
import assert from 'node:assert/strict';
import { validateOrder } from './order-form.ts';

const valid = {
  publicationId: 'publication-1',
  emoji: '🔥',
  count: '10',
  paymentAmountValue: '500',
  paymentCurrencyId: 'currency-1',
  startDate: '2026-01-31T10:00:00.000Z',
  endDate: '2026-02-01T10:00:00.000Z',
};

test('accepts a complete order and one with empty dates', () => {
  assert.deepEqual(validateOrder(valid), {});
  assert.deepEqual(
    validateOrder({ ...valid, startDate: '', endDate: '' }),
    {},
  );
});

test('requires an emoji, a currency and a publication', () => {
  const errors = validateOrder({
    ...valid,
    emoji: '  ',
    paymentCurrencyId: '',
    publicationId: '',
  });
  assert.ok(errors.emoji);
  assert.ok(errors.paymentCurrencyId);
  assert.ok(errors.publicationId);
});

test('rejects non-positive and fractional counts', () => {
  assert.ok(validateOrder({ ...valid, count: '0' }).count);
  assert.ok(validateOrder({ ...valid, count: '1.5' }).count);
  assert.ok(validateOrder({ ...valid, count: '' }).count);
});

test('rejects a date-only start and a reversed range', () => {
  assert.ok(validateOrder({ ...valid, startDate: '2026-01-31' }).startDate);
  assert.ok(
    validateOrder({
      ...valid,
      startDate: '2026-02-02T10:00:00.000Z',
      endDate: '2026-02-01T10:00:00.000Z',
    }).endDate,
  );
});
