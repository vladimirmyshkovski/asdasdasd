import { AutoImportConsumer } from './autoimport.consumer';
import type { AutoImportDatabaseProvider } from './provider/autoimport.db.provider';
import type { CmsPublicationGrpcProvider } from './provider/cms.grpc.provider';
import type { TelegramPostDatabaseProvider } from '../post/provider';

describe('AutoImportConsumer', () => {
  const cms = {
    autoImportTelegramMessages: jest.fn(),
    syncTelegramPostMessages: jest.fn(),
  };
  const database = {
    setChannelLastImportedTgId: jest.fn(),
  };
  const posts = {
    getTelegramPostIdsByTgIds: jest.fn(),
    getTelegramPostById: jest.fn(),
    updateTelegramPostById: jest.fn(),
    updateTelegramMessageById: jest.fn(),
    deleteTelegramMessagesByIds: jest.fn(),
    deleteTelegramPostById: jest.fn(),
  };
  const consumer = new AutoImportConsumer(
    cms as unknown as CmsPublicationGrpcProvider,
    database as unknown as AutoImportDatabaseProvider,
    posts as unknown as TelegramPostDatabaseProvider,
  );

  beforeEach(() => jest.clearAllMocks());

  it('asks cms-service for a publication and moves the watermark', async () => {
    cms.autoImportTelegramMessages.mockResolvedValueOnce({
      success: {
        publicationId: 'publication-1',
        postId: 'post-1',
        alreadyImported: false,
      },
    });
    database.setChannelLastImportedTgId.mockResolvedValueOnce({
      id: 'channel-1',
    } as never);

    await consumer.import({
      data: {
        channelId: 'channel-1',
        organizationId: 'org-1',
        messageIds: ['10', '11', '12'],
      },
    } as never);

    expect(cms.autoImportTelegramMessages).toHaveBeenCalledWith({
      channelId: 'channel-1',
      messageIds: ['10', '11', '12'],
      groupedId: undefined,
      planName: undefined,
      organizationId: 'org-1',
    });
    expect(database.setChannelLastImportedTgId).toHaveBeenCalledWith({
      id: 'channel-1',
      organizationId: 'org-1',
      lastImportedTgId: 12,
    });
  });

  it('does not move the watermark when cms-service fails', async () => {
    cms.autoImportTelegramMessages.mockResolvedValueOnce({
      error: { message: 'UNRECOGNIZED' },
    });

    await expect(
      consumer.import({
        data: {
          channelId: 'channel-1',
          organizationId: 'org-1',
          messageIds: ['10'],
        },
      } as never),
    ).rejects.toThrow('UNRECOGNIZED');

    expect(database.setChannelLastImportedTgId).not.toHaveBeenCalled();
  });

  describe('synchronization', () => {
    /** The messages of the post of the channel. */
    const postMessages = [
      { id: 'msg-1', messageContentId: 'mc-1', tgId: '10' },
      { id: 'msg-2', messageContentId: 'mc-2', tgId: '11' },
    ];

    beforeEach(() => {
      posts.getTelegramPostIdsByTgIds.mockResolvedValue([
        {
          id: 'post-1',
          groupedId: null,
          messages: [{ id: 'msg-1', tgId: '10' }],
        },
      ]);
      posts.getTelegramPostById.mockResolvedValue({
        id: 'post-1',
        channel: { id: 'channel-1' },
        channelId: 'channel-1',
        url: 'https://t.me/channel/10',
        groupedId: null,
        raw: {},
        organizationId: 'org-1',
        messages: postMessages,
      });
      posts.updateTelegramPostById.mockResolvedValue({ id: 'post-1' });
      posts.updateTelegramMessageById.mockResolvedValue({ id: 'msg-1' });
      posts.deleteTelegramMessagesByIds.mockResolvedValue([{ id: 'msg-2' }]);
      posts.deleteTelegramPostById.mockResolvedValue({ id: 'post-1' });
      cms.syncTelegramPostMessages.mockResolvedValue({
        success: {
          publicationId: 'pub-1',
          contentId: 'content-v2',
          changed: true,
          messages: [
            { tgId: '10', messageContentId: 'mc-3' },
            { tgId: '11', messageContentId: 'mc-2' },
          ],
        },
      });
    });

    it('asks cms-service for the next version and points the message to the new row', async () => {
      await consumer.sync({
        data: {
          channelId: 'channel-1',
          organizationId: 'org-1',
          editedMessageIds: ['10'],
          deletedMessageIds: [],
        },
      } as never);

      expect(cms.syncTelegramPostMessages).toHaveBeenCalledWith({
        postId: 'post-1',
        channelId: 'channel-1',
        messages: [
          {
            tgId: '10',
            messageContentId: 'mc-1',
            deleted: false,
            edited: true,
          },
          {
            tgId: '11',
            messageContentId: 'mc-2',
            deleted: false,
            edited: false,
          },
        ],
        organizationId: 'org-1',
      });

      // The edited message points to the new row of the content.
      expect(posts.updateTelegramMessageById).toHaveBeenCalledWith({
        id: 'msg-1',
        organizationId: 'org-1',
        postId: 'post-1',
        messageContentId: 'mc-3',
        tgId: '10',
      });
      expect(posts.updateTelegramMessageById).toHaveBeenCalledTimes(1);

      // The link between the messages and the rows of the content is rebuilt.
      expect(posts.updateTelegramPostById).toHaveBeenCalledWith({
        id: 'post-1',
        organizationId: 'org-1',
        channel: 'channel-1',
        url: 'https://t.me/channel/10',
        groupedId: undefined,
        raw: {
          fileIds: [
            { messageContentId: 'mc-3', tgId: '10' },
            { messageContentId: 'mc-2', tgId: '11' },
          ],
        },
      });

      expect(posts.deleteTelegramMessagesByIds).not.toHaveBeenCalled();
      expect(posts.deleteTelegramPostById).not.toHaveBeenCalled();
    });

    it('keeps the fields of the raw data of the post that are not the link', async () => {
      posts.getTelegramPostById.mockResolvedValue({
        id: 'post-1',
        channel: { id: 'channel-1' },
        channelId: 'channel-1',
        url: 'https://t.me/channel/10',
        groupedId: 'album-7',
        raw: { groupedId: 'album-7', fileIds: [] },
        organizationId: 'org-1',
        messages: postMessages,
      });

      await consumer.sync({
        data: {
          channelId: 'channel-1',
          organizationId: 'org-1',
          editedMessageIds: ['10'],
          deletedMessageIds: [],
        },
      } as never);

      expect(posts.updateTelegramPostById).toHaveBeenCalledWith(
        expect.objectContaining({
          groupedId: 'album-7',
          raw: {
            groupedId: 'album-7',
            fileIds: [
              { messageContentId: 'mc-3', tgId: '10' },
              { messageContentId: 'mc-2', tgId: '11' },
            ],
          },
        }),
      );
    });

    it('removes the deleted message and keeps the post', async () => {
      await consumer.sync({
        data: {
          channelId: 'channel-1',
          organizationId: 'org-1',
          editedMessageIds: [],
          deletedMessageIds: ['11'],
        },
      } as never);

      expect(cms.syncTelegramPostMessages).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: [
            {
              tgId: '10',
              messageContentId: 'mc-1',
              deleted: false,
              edited: false,
            },
            {
              tgId: '11',
              messageContentId: 'mc-2',
              deleted: true,
              edited: false,
            },
          ],
        }),
      );

      expect(posts.deleteTelegramMessagesByIds).toHaveBeenCalledWith({
        arrayIds: ['msg-2'],
        organizationId: 'org-1',
      });
      expect(posts.deleteTelegramPostById).not.toHaveBeenCalled();
    });

    it('removes the post when all of its messages were deleted', async () => {
      posts.getTelegramPostIdsByTgIds.mockResolvedValue([
        {
          id: 'post-1',
          groupedId: null,
          messages: [
            { id: 'msg-1', tgId: '10' },
            { id: 'msg-2', tgId: '11' },
          ],
        },
      ]);
      cms.syncTelegramPostMessages.mockResolvedValue({
        success: {
          publicationId: 'pub-1',
          contentId: 'content-v2',
          changed: true,
          messages: [],
        },
      });

      await consumer.sync({
        data: {
          channelId: 'channel-1',
          organizationId: 'org-1',
          editedMessageIds: [],
          deletedMessageIds: ['10', '11'],
        },
      } as never);

      expect(posts.deleteTelegramMessagesByIds).toHaveBeenCalledWith({
        arrayIds: ['msg-1', 'msg-2'],
        organizationId: 'org-1',
      });
      expect(posts.deleteTelegramPostById).toHaveBeenCalledWith({
        id: 'post-1',
        organizationId: 'org-1',
      });
    });

    it('skips the messages that were not imported', async () => {
      posts.getTelegramPostIdsByTgIds.mockResolvedValue([]);

      await consumer.sync({
        data: {
          channelId: 'channel-1',
          organizationId: 'org-1',
          editedMessageIds: ['10'],
          deletedMessageIds: [],
        },
      } as never);

      expect(cms.syncTelegramPostMessages).not.toHaveBeenCalled();
    });
  });
});
