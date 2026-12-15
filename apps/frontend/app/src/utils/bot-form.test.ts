import test from 'node:test';
import assert from 'node:assert/strict';
import { validateBot } from './bot-form.ts';

test('accepts a named bot with a token on create', () => {
  assert.deepEqual(
    validateBot({ name: 'Helper', token: '123:abc' }, { tokenRequired: true }),
    {},
  );
});

test('requires a name and, on create, a token', () => {
  const errors = validateBot({ name: '  ', token: '' }, { tokenRequired: true });
  assert.ok(errors.name);
  assert.ok(errors.token);
});

test('update allows a blank token (keeps the stored one)', () => {
  assert.deepEqual(validateBot({ name: 'Helper', token: '' }), {});
  assert.ok(validateBot({ name: '', token: '' }).name);
});

test('rejects a token with whitespace', () => {
  assert.ok(validateBot({ name: 'Helper', token: '123 abc' }).token);
});
