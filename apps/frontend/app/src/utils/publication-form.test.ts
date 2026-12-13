import test from 'node:test';
import assert from 'node:assert/strict';
import { publicationText, validatePublication } from './publication-form.ts';

const valid = {
  text: 'Hello',
  startDate: '2026-01-31T10:00:00.000Z',
  endDate: '2026-02-01T10:00:00.000Z',
};

test('accepts a filled form', () => {
  assert.deepEqual(validatePublication(valid), {});
});

test('rejects empty text, including markup-only input', () => {
  assert.ok(validatePublication({ ...valid, text: '   ' }).text);
  assert.ok(validatePublication({ ...valid, text: '<p></p>' }).text);
});

test('rejects unparseable dates', () => {
  const errors = validatePublication({
    ...valid,
    startDate: 'tomorrow',
    endDate: '',
  });
  assert.ok(errors.startDate);
  assert.ok(errors.endDate);
});

test('rejects an end date before the start date', () => {
  assert.equal(
    validatePublication({ ...valid, endDate: '2026-01-30T10:00:00.000Z' }).endDate,
    'The end date cannot be before the start date.',
  );
});

test('accepts the same instant twice', () => {
  assert.deepEqual(validatePublication({ ...valid, endDate: valid.startDate }), {});
});

test('reads text from the object shape the forms write', () => {
  assert.equal(
    publicationText(JSON.stringify({ message: 'Hello', files: [] })),
    'Hello',
  );
});

test('reads text from a legacy array payload', () => {
  assert.equal(publicationText(JSON.stringify([{ text: 'Legacy' }])), 'Legacy');
});

test('returns empty text for missing or malformed payloads', () => {
  assert.equal(publicationText(null), '');
  assert.equal(publicationText('not json'), '');
  assert.equal(publicationText('{}'), '');
});
