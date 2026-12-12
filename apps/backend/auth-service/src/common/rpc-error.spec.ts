import { status } from '@grpc/grpc-js';
import { Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { logAndFailRpc, rpcError } from './rpc-error';

function capture(fn: () => never): RpcException {
  try {
    fn();
  } catch (error) {
    return error as RpcException;
  }
  throw new Error('expected a throw');
}

describe('rpcError', () => {
  it('carries the message on both the exception and the payload', () => {
    const error = rpcError('boom');

    expect(error).toBeInstanceOf(RpcException);
    expect(error.message).toBe('boom');
    expect(error.getError()).toEqual({
      code: status.INTERNAL,
      message: 'boom',
    });
  });

  it('accepts an explicit status', () => {
    expect(rpcError('missing', status.NOT_FOUND).getError()).toEqual({
      code: status.NOT_FOUND,
      message: 'missing',
    });
  });
});

describe('logAndFailRpc', () => {
  let logger: Logger;

  beforeEach(() => {
    logger = { error: jest.fn() } as unknown as Logger;
  });

  it('logs the stack and throws INTERNAL with the default message', () => {
    const cause = new Error('db down');

    const error = capture(() => logAndFailRpc(logger, 'create failed', cause));

    expect(logger.error).toHaveBeenCalledWith('create failed', cause.stack);
    expect(error.getError()).toEqual({
      code: status.INTERNAL,
      message: 'Unrecognized error!',
    });
  });

  it('uses the method-specific message when given', () => {
    const error = capture(() =>
      logAndFailRpc(
        logger,
        'create failed',
        new Error('x'),
        'Failed to create API key',
      ),
    );

    expect(error.getError()).toEqual({
      code: status.INTERNAL,
      message: 'Failed to create API key',
    });
  });

  it('stringifies non-Error values for the log', () => {
    capture(() => logAndFailRpc(logger, 'create failed', 'plain string'));

    expect(logger.error).toHaveBeenCalledWith('create failed', 'plain string');
  });
});
