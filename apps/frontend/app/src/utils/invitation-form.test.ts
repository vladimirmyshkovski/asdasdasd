import test from 'node:test';
import assert from 'node:assert/strict';
import { validateInvitation } from './invitation-form.ts';

const valid = { email: 'invitee@example.com', roleId: 'role-1' };

test('accepts an email and a role', () => {
  assert.deepEqual(validateInvitation(valid), {});
});

test('rejects a missing or malformed email', () => {
  assert.ok(validateInvitation({ ...valid, email: '' }).email);
  assert.ok(validateInvitation({ ...valid, email: '   ' }).email);
  assert.ok(validateInvitation({ ...valid, email: 'invitee@example' }).email);
  assert.ok(validateInvitation({ ...valid, email: 'nope' }).email);
});

test('rejects a missing role', () => {
  assert.ok(validateInvitation({ ...valid, roleId: '' }).roleId);
});

test('trims the email before checking it', () => {
  assert.deepEqual(validateInvitation({ ...valid, email: ' a@b.co ' }), {});
});
