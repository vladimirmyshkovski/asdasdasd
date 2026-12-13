import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePlan } from './plan-form.ts';

const valid = {
  name: 'Weekly news',
  channelId: 'channel-1',
  startDate: '',
  endDate: '',
};

test('accepts a minimal valid plan', () => {
  assert.deepEqual(validatePlan(valid), {});
});

test('requires a name and a channel', () => {
  const errors = validatePlan({ ...valid, name: '  ', channelId: '' });
  assert.ok(errors.name);
  assert.ok(errors.channelId);
});

test('rejects a date-only start date', () => {
  assert.ok(validatePlan({ ...valid, startDate: '2026-01-31' }).startDate);
});

test('rejects an inverted range', () => {
  const errors = validatePlan({
    ...valid,
    startDate: '2026-02-01T10:00:00Z',
    endDate: '2026-01-31T10:00:00Z',
  });
  assert.equal(errors.endDate, 'The end date cannot be before the start date.');
});
