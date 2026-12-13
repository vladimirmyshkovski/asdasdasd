import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTeam } from './team-form.ts';

test('accepts a team with and without a slug', () => {
  assert.deepEqual(
    validateTeam({ name: 'Team One', slug: '', isPublic: false }),
    {},
  );
  assert.deepEqual(
    validateTeam({ name: 'Team One', slug: 'team-one', isPublic: true }),
    {},
  );
});

test('requires a non-empty name', () => {
  assert.ok(validateTeam({ name: '  ', slug: '', isPublic: false }).name);
});
