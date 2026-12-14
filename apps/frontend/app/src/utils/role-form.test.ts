import test from 'node:test';
import assert from 'node:assert/strict';
import { PERMISSIONS, validateRole } from './role-form.ts';

test('accepts a named role with known permissions', () => {
  assert.deepEqual(
    validateRole({ name: 'Editor', permissions: ['CmsPostCreate'] }),
    {},
  );
});

test('accepts a role without permissions', () => {
  assert.deepEqual(validateRole({ name: 'Reader', permissions: [] }), {});
});

test('rejects a blank or whitespace-only name', () => {
  assert.ok(validateRole({ name: '', permissions: [] }).name);
  assert.ok(validateRole({ name: '   ', permissions: [] }).name);
});

test('rejects a name longer than 64 characters', () => {
  assert.ok(validateRole({ name: 'a'.repeat(65), permissions: [] }).name);
  assert.equal(validateRole({ name: 'a'.repeat(64), permissions: [] }).name, undefined);
});

test('rejects a permission outside the enum', () => {
  assert.ok(
    validateRole({ name: 'Editor', permissions: ['NotAPermission'] }).permissions,
  );
});

test('every listed permission passes its own validation', () => {
  for (const permission of PERMISSIONS) {
    assert.equal(
      validateRole({ name: 'Role', permissions: [permission] }).permissions,
      undefined,
    );
  }
});
