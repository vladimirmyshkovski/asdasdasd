import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAppUpdate } from './app-form.ts';

const empty = { phone: '', apiId: '', apiHash: '', password: '' };

test('rejects an empty update', () => {
  assert.ok(validateAppUpdate(empty).form);
  assert.ok(validateAppUpdate({ ...empty, phone: '   ' }).form);
});

test('accepts any single filled field', () => {
  for (const field of ['phone', 'apiId', 'apiHash', 'password'] as const) {
    assert.deepEqual(validateAppUpdate({ ...empty, [field]: 'value' }), {});
  }
});
