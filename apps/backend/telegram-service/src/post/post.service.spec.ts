import { TelegramPostService } from './post.service';
import type { TelegramPostDatabaseProvider } from './provider/db.provider';

describe('TelegramPostService', () => {
  const db = {
    createTelegramPost: jest.fn(),
    createTelegramMessage: jest.fn(),
    getTelegramPostById: jest.fn(),
    getTelegramPostIdsByTgIds: jest.fn(),
    getTelegramPostsCountByChannelId: jest.fn(),
    updateTelegramPostById: jest.fn(),
    updateTelegramMessageById: jest.fn(),
    deleteTelegramMessageByTelegramPostId: jest.fn(),
    deleteTelegramPostById: jest.fn(),
  } as unknown as TelegramPostDatabaseProvider;
  const service = new TelegramPostService(db);

  beforeEach(() => jest.clearAllMocks());

  it('creates a post and its messages from fileIds', async () => {
    jest.spyOn(db, 'createTelegramPost').mockResolvedValueOnce({
      id: 'post-1',
    } as never);
    jest.spyOn(db, 'createTelegramMessage').mockResolvedValue({
      id: 'msg-1',
    } as never);

    const result = await service.createTelegramPost({
      channel: 'channel-1',
      raw: JSON.stringify({
        fileIds: [{ messageContentId: 'content-1', tgId: 'tg-1' }],
      }),
      url: 'https://example.com',
      organizationId: 'org-1',
    });

    expect(result).toEqual({ success: { id: 'post-1' } });
    expect(db.createTelegramMessage).toHaveBeenCalledWith({
      messageContentId: 'content-1',
      tgId: 'tg-1',
      postId: 'post-1',
      organizationId: 'org-1',
    });
  });

  it('maps a stored post to the response shape', async () => {
    jest.spyOn(db, 'getTelegramPostById').mockResolvedValueOnce({
      channel: { id: 'channel-1' },
      messages: [],
      groupedId: null,
    } as never);

    const result = await service.getTelegramPostById({
      id: 'post-1',
      organizationId: 'org-1',
    });

    expect(result.success).toMatchObject({
      channel: 'channel-1',
      raw: '[]',
      groupedId: 'null',
    });
  });

  it('returns the post count for a channel', async () => {
    jest
      .spyOn(db, 'getTelegramPostsCountByChannelId')
      .mockResolvedValueOnce({ count: 3 } as never);

    await expect(
      service.getTelegramPostsCountByChannelId({
        id: 'channel-1',
        organizationId: 'org-1',
      }),
    ).resolves.toEqual({ success: { count: 3 } });
  });

  it('updates a post and its messages', async () => {
    jest
      .spyOn(db, 'updateTelegramPostById')
      .mockResolvedValueOnce({ id: 'post-1' } as never);
    jest.spyOn(db, 'updateTelegramMessageById').mockResolvedValue({} as never);

    const result = await service.updateTelegramPostById({
      id: 'post-1',
      channel: 'channel-1',
      raw: JSON.stringify({ fileIds: [] }),
      url: 'https://example.com',
      organizationId: 'org-1',
      messages: [
        {
          id: 'msg-1',
          messageContentId: 'content-1',
          tgId: 'tg-1',
        },
      ],
    } as never);

    expect(result).toEqual({ success: { id: 'post-1' } });
    expect(db.updateTelegramMessageById).toHaveBeenCalledWith({
      id: 'msg-1',
      messageContentId: 'content-1',
      tgId: 'tg-1',
      postId: 'post-1',
      organizationId: 'org-1',
    });
  });

  it('deletes an existing post', async () => {
    jest.spyOn(db, 'getTelegramPostById').mockResolvedValueOnce({
      id: 'post-1',
    } as never);
    jest
      .spyOn(db, 'deleteTelegramMessageByTelegramPostId')
      .mockResolvedValue({} as never);
    jest
      .spyOn(db, 'deleteTelegramPostById')
      .mockResolvedValueOnce({ id: 'post-1' } as never);

    await expect(
      service.deleteTelegramPostById({
        id: 'post-1',
        organizationId: 'org-1',
      } as never),
    ).resolves.toEqual({ success: { id: 'post-1' } });
  });

  it('returns only the posts that contain all of the given telegram ids', async () => {
    jest.spyOn(db, 'getTelegramPostIdsByTgIds').mockResolvedValueOnce([
      {
        id: 'post-1',
        groupedId: 'album-1',
        messages: [{ id: 'm1', tgId: '10' }],
      },
      {
        id: 'post-2',
        groupedId: 'album-2',
        messages: [
          { id: 'm2', tgId: '11' },
          { id: 'm3', tgId: '12' },
        ],
      },
    ] as never);

    const result = await service.getTelegramPostIdsByTgIds({
      channelId: 'channel-1',
      tgIds: ['11', '12'],
      organizationId: 'org-1',
    });

    expect(result).toEqual({ success: { postIds: ['post-2'] } });
  });

  it('returns no post when the channel has no matching messages', async () => {
    jest
      .spyOn(db, 'getTelegramPostIdsByTgIds')
      .mockResolvedValueOnce([] as never);

    const result = await service.getTelegramPostIdsByTgIds({
      channelId: 'channel-1',
      tgIds: ['11'],
      organizationId: 'org-1',
    });

    expect(result).toEqual({ success: { postIds: [] } });
  });
});
