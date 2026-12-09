import { Logger } from '@nestjs/common';
import { CmsServiceError } from '@kvads/common-module';
import { PlanServiceErrorCode } from '@kvads/proto/target/cms/plan.pb';
import { toPlanErrorResponse } from './plan.helper';

describe('toPlanErrorResponse', () => {
  afterEach(() => jest.restoreAllMocks());

  it('maps a domain code to the plan proto enum', () => {
    expect(
      toPlanErrorResponse(
        new CmsServiceError({
          code: 'PLAN_DOES_NOT_EXIST',
          message: 'Plan 1 not found',
        }),
      ),
    ).toEqual({
      error: {
        code: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
        message: 'Plan 1 not found',
      },
    });
  });

  it('logs and hides an unexpected error message', () => {
    const log = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    expect(
      toPlanErrorResponse(new Error('EdgeQL: syntax error near "select"')),
    ).toEqual({
      error: {
        code: PlanServiceErrorCode.UNRECOGNIZED,
        message: 'Internal error',
      },
    });
    expect(log).toHaveBeenCalled();
  });
});
