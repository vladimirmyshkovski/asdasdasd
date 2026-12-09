import { Logger } from '@nestjs/common';
import { CmsServiceError } from '@kvads/common-module';
import { PublicationServiceErrorCode } from '@kvads/proto/target/cms/publication/publication.pb';
import { toPublicationErrorResponse } from './publication.handler';

describe('toPublicationErrorResponse', () => {
  afterEach(() => jest.restoreAllMocks());

  it('maps a domain code to the publication proto enum', () => {
    expect(
      toPublicationErrorResponse(
        new CmsServiceError({
          code: 'PUBLICATION_NOT_POSTED',
          message: 'Publication 1 is not posted',
        }),
      ),
    ).toEqual({
      error: {
        code: PublicationServiceErrorCode.PUBLICATION_NOT_POSTED,
        message: 'Publication 1 is not posted',
      },
    });
  });

  it('maps a code without a publication equivalent to UNRECOGNIZED', () => {
    expect(
      toPublicationErrorResponse(
        new CmsServiceError({
          code: 'PLAN_IS_NOT_DELETED',
          message: 'Plan 1 is not deleted',
        }),
      ),
    ).toEqual({
      error: {
        code: PublicationServiceErrorCode.UNRECOGNIZED,
        message: 'Plan 1 is not deleted',
      },
    });
  });

  it('logs and hides an unexpected error message', () => {
    const log = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    expect(
      toPublicationErrorResponse(
        new Error('EdgeQL: syntax error near "select"'),
      ),
    ).toEqual({
      error: {
        code: PublicationServiceErrorCode.UNRECOGNIZED,
        message: 'Internal error',
      },
    });
    expect(log).toHaveBeenCalled();
  });
});
