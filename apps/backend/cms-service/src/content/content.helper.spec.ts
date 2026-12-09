import { Logger } from '@nestjs/common';
import { CmsServiceError } from '@kvads/common-module';
import { ContentServiceErrorCode } from '@kvads/proto/target/cms/content/content.pb';
import {
  nextVersionId,
  parseContentRaw,
  toContentErrorResponse,
} from './content.helper';

describe('parseContentRaw', () => {
  it('returns the parsed payload', () => {
    expect(
      parseContentRaw('{"prevId":null,"files":[{"text":"hi","url":"u"}]}'),
    ).toEqual({ prevId: null, files: [{ text: 'hi', url: 'u' }] });
  });

  it.each(['not-json', '{}', '{"files":{}}', 'null'])(
    'rejects %p with INVALID_RAW',
    (raw) => {
      expect(() => parseContentRaw(raw)).toThrow(CmsServiceError);
      try {
        parseContentRaw(raw);
      } catch (err) {
        expect((err as CmsServiceError).code).toBe('INVALID_RAW');
      }
    },
  );
});

describe('nextVersionId', () => {
  it('increments a numeric id', () => {
    expect(nextVersionId('1')).toBe('2');
    expect(nextVersionId('41')).toBe('42');
  });

  it.each(['', 'abc', '-1'])('rejects %p', (current) => {
    expect(() => nextVersionId(current)).toThrow('Invalid content versionId');
  });
});

describe('toContentErrorResponse', () => {
  afterEach(() => jest.restoreAllMocks());

  it('keeps a domain code and message', () => {
    expect(
      toContentErrorResponse(
        new CmsServiceError({
          code: 'CONTENT_DOES_NOT_EXIST',
          message: 'Content 1 not found',
        }),
      ),
    ).toEqual({
      error: {
        code: ContentServiceErrorCode.DOES_NOT_EXIST,
        message: 'Content 1 not found',
      },
    });
  });

  it('logs and hides an unexpected error message', () => {
    const log = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    expect(
      toContentErrorResponse(new Error('EdgeQL: syntax error near "select"')),
    ).toEqual({
      error: {
        code: ContentServiceErrorCode.UNRECOGNIZED,
        message: 'Internal error',
      },
    });
    expect(log).toHaveBeenCalled();
  });
});
