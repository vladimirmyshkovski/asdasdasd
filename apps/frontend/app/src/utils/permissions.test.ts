import test from 'node:test';
import assert from 'node:assert/strict';
import { hasPermission } from './permissions.ts';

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
