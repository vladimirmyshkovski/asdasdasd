import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';
import { PostTelegramChannelService } from './post.service';

describe('PostTelegramChannelService.getTelegramPostById', () => {
  function buildService(errorMessage?: string) {
    const postService = {
      getTelegramPostById: jest
        .fn()
        .mockResolvedValue(
          errorMessage ? { error: { message: errorMessage } } : { success: {} },
        ),
    };
    const service = new PostTelegramChannelService(
      {} as never,
      {} as never,
      postService as never,
    );
    return { service, postService };
  }

  it('throws a structured NOT_FOUND for a missing post', async () => {
    const { service } = buildService('TELEGRAM_POST_DOES_NOT_EXIST');

    const error: RpcException = await service
      .getTelegramPostById({ id: '00000000-0000-0000-0000-000000000000' })
      .catch((e) => e);

    expect(error).toBeInstanceOf(RpcException);
    expect(error.getError()).toEqual({
      code: status.NOT_FOUND,
      message: 'TELEGRAM_POST_DOES_NOT_EXIST',
    });
    // Envelope-based callers rely on Error.message staying populated.
    expect(error.message).toBe('TELEGRAM_POST_DOES_NOT_EXIST');
  });
});
