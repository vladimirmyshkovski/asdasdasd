import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeUsername,
  validateCreate,
  validateUpdate,
  type ChannelFormValues,
} from './channel-form.ts';

const valid: ChannelFormValues = {
  appId: 'app-1',
  username: 'my_channel',
  title: 'My channel',
  about: '',
};

test('normalizeUsername trims and drops the leading @', () => {
  assert.equal(normalizeUsername('  @my_channel '), 'my_channel');
  assert.equal(normalizeUsername('my_channel'), 'my_channel');
});

test('validateCreate accepts a filled form', () => {
  assert.deepEqual(validateCreate(valid), {});
});

test('validateCreate reports every empty field at once', () => {
  const errors = validateCreate({
    appId: '',
    username: '',
    title: '',
    about: '',
  });
  assert.deepEqual(Object.keys(errors).sort(), ['appId', 'title', 'username']);
});

test('username rules: 5–32 chars, letter first, no dashes', () => {
  for (const username of ['abcd', '@1channel', 'my-channel', '@_channel', 'a'.repeat(33)]) {
    assert.ok(
      validateCreate({ ...valid, username }).username,
      `${username} must be rejected`,
    );
  }
  for (const username of ['abcde', '@my_channel', 'A'.repeat(32)]) {
    assert.equal(
      validateCreate({ ...valid, username }).username,
      undefined,
      `${username} must be accepted`,
    );
  }
});

test('title is required and capped at 128 characters', () => {
  assert.ok(validateCreate({ ...valid, title: '   ' }).title);
  assert.ok(validateCreate({ ...valid, title: 'a'.repeat(129) }).title);
  assert.equal(validateCreate({ ...valid, title: 'a'.repeat(128) }).title, undefined);
});

test('about is optional and capped at 255 characters', () => {
  assert.equal(validateCreate({ ...valid, about: 'a'.repeat(255) }).about, undefined);
  assert.ok(validateCreate({ ...valid, about: 'a'.repeat(256) }).about);
});

test('validateUpdate only checks the username', () => {
  assert.deepEqual(validateUpdate({ username: '@my_channel' }), {});
  assert.deepEqual(Object.keys(validateUpdate({ username: 'x' })), ['username']);
});
