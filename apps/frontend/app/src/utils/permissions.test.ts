import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasPermission,
  permissionsForOrganization,
} from './permissions.ts';

test('Owner implies every permission', () => {
  assert.equal(hasPermission(['Owner'], 'TelegramBotDelete'), true);
});

test('a listed permission is allowed, an unlisted one is not', () => {
  const permissions = ['TelegramBotRead', 'TelegramBotCreate'];
  assert.equal(hasPermission(permissions, 'TelegramBotCreate'), true);
  assert.equal(hasPermission(permissions, 'TelegramBotDelete'), false);
});

test('empty permissions allow nothing', () => {
  assert.equal(hasPermission([], 'TelegramBotRead'), false);
});

test('picks the membership of the selected organization or the first one', () => {
  const memberships = [
    { organizationId: 'org-1', permissions: ['CmsPostRead'] },
    { organizationId: 'org-2', permissions: ['Owner'] },
  ];
  assert.deepEqual(
    permissionsForOrganization(memberships, 'org-2'),
    ['Owner'],
  );
  assert.deepEqual(
    permissionsForOrganization(memberships, 'missing'),
    [],
  );
  assert.deepEqual(
    permissionsForOrganization(memberships),
    ['CmsPostRead'],
  );
  assert.deepEqual(permissionsForOrganization(null, 'org-1'), []);
});
