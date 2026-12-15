import test from 'node:test';
import assert from 'node:assert/strict';
import { validateInvoice } from './invoice-form.ts';

const valid = { value: '100', currencyId: 'currency-1' };

test('accepts a positive whole amount and a currency', () => {
  assert.deepEqual(validateInvoice(valid), {});
});

test('rejects a missing amount', () => {
  assert.ok(validateInvoice({ ...valid, value: '' }).value);
  assert.ok(validateInvoice({ ...valid, value: '   ' }).value);
});

test('rejects zero, negatives, fractions and junk', () => {
  for (const value of ['0', '-5', '1.5', 'ten', '1e3']) {
    assert.ok(validateInvoice({ ...valid, value }).value, value);
  }
});

test('accepts a plain integer string with surrounding spaces', () => {
  assert.deepEqual(validateInvoice({ ...valid, value: ' 42 ' }), {});
});

test('rejects a missing currency', () => {
  assert.ok(validateInvoice({ ...valid, currencyId: '' }).currencyId);
});
