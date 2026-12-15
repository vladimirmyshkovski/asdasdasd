import test from 'node:test';
import assert from 'node:assert/strict';
import { validateApiKey } from './api-key-form.ts';

test('accepts a named key', () => {
  assert.deepEqual(validateApiKey({ name: 'CI' }), {});
});

test('rejects a blank or whitespace-only name', () => {
  assert.ok(validateApiKey({ name: '' }).name);
  assert.ok(validateApiKey({ name: '   ' }).name);
});

test('rejects a name longer than 64 characters', () => {
  assert.ok(validateApiKey({ name: 'a'.repeat(65) }).name);
  assert.equal(validateApiKey({ name: 'a'.repeat(64) }).name, undefined);
});
