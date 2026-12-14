import test from 'node:test';
import assert from 'node:assert/strict';
import { validateMember } from './member-form.ts';

test('rejects a member without a role', () => {
  assert.ok(validateMember({ roleId: '' }).roleId);
});

test('accepts a member with a role', () => {
  assert.deepEqual(validateMember({ roleId: 'role-1' }), {});
});
