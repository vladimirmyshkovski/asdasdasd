import { parseMinioUseSsl } from './minio-client.module';

describe('parseMinioUseSsl', () => {
  it('defaults to false when unset or empty', () => {
    expect(parseMinioUseSsl(undefined)).toBe(false);
    expect(parseMinioUseSsl('')).toBe(false);
  });

  it('reads true and false', () => {
    expect(parseMinioUseSsl('true')).toBe(true);
    expect(parseMinioUseSsl('false')).toBe(false);
  });

  it.each(['TRUE', '1', 'yes', 'false '])(
    'rejects invalid MINIO_USE_SSL=%p',
    (raw) => {
      expect(() => parseMinioUseSsl(raw)).toThrow(
        /MINIO_USE_SSL must be "true" or "false"/,
      );
    },
  );
});
