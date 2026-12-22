import { PublicationSyncService } from './publication.sync.service';
import type { ContentService } from '../../content/content.service';
import type { PublicationService } from '../publication.service';
import type { PublicationDatabaseProvider } from '../provider/db.provider';
import type { TelegramChannelGrpcServiseProvider } from '../provider/grcp.channel.provider';

/**
 * The synchronization never deletes anything in cms-service: an edit creates
 * the next version of the content, a deletion creates the next version
 * without the message.
 */
describe('PublicationSyncService', () => {
  const contentService = {
    getContentById: jest.fn(),
    updateContentById: jest.fn(),
  };
  const publicationService = {
    getPublicationById: jest.fn(),
    updatePublicationById: jest.fn(),
  };
  const publicationDatabase = {
    getPublicationByPostId: jest.fn(),
  };
  const telegramChannel = {
    getContentFromTgMessagesById: jest.fn(),
  };

  const sync = new PublicationSyncService(
    contentService as unknown as ContentService,
    publicationService as unknown as PublicationService,
    publicationDatabase as unknown as PublicationDatabaseProvider,
    telegramChannel as unknown as TelegramChannelGrpcServiseProvider,
  );

  const request = {
    postId: 'post-1',
    channelId: 'channel-1',
    organizationId: 'org-1',
    messages: [],
  };

  /** The album of the current version of the content. */
  const currentRows = [
    { id: 'mc-1', text: 'old caption', url: 'http://minio/1.jpg' },
    { id: 'mc-2', text: 'second message', url: '' },
  ];

  /** The album of the version that was created by the synchronization. */
  let nextRows: typeof currentRows = [];

  beforeEach(() => {
    jest.clearAllMocks();
    nextRows = [];

    publicationDatabase.getPublicationByPostId.mockResolvedValue({
      id: 'pub-1',
      postId: 'post-1',
    });
    publicationService.getPublicationById.mockResolvedValue({
      id: 'pub-1',
      plan: { id: 'plan-1' },
      content: { id: 'content-v1' },
      channelId: 'channel-1',
      postId: 'post-1',
      status: 'Published',
      startDate: '2026-12-17T10:00:00+00:00',
      endDate: '2026-12-18T10:00:00+00:00',
    });
    contentService.getContentById.mockImplementation(
      async ({ id }: { id: string }) => ({
        success: {
          id,
          raw: JSON.stringify(id === 'content-v1' ? currentRows : nextRows),
        },
      }),
    );
    contentService.updateContentById.mockImplementation(
      async ({ raw }: { raw: string }) => {
        // The database shares the row of an unchanged message and creates the
        // next generation of a changed one.
        const files = JSON.parse(raw).files as {
          text?: string;
          url?: string;
          prevId: string;
        }[];
        nextRows = files.map((file) => {
          const base = currentRows.find((row) => row.id === file.prevId);
          const changed =
            !base ||
            base.text !== (file.text ?? '') ||
            base.url !== (file.url ?? '');
          return {
            id: changed ? `next-${file.prevId}` : file.prevId,
            text: file.text ?? '',
            url: file.url ?? '',
          };
        });
        return { success: { id: 'content-v2' } };
      },
    );
    publicationService.updatePublicationById.mockResolvedValue({
      success: { id: 'pub-1' },
    });
    telegramChannel.getContentFromTgMessagesById.mockResolvedValue({
      success: {
        messageContents: [
          {
            tgId: '10',
            text: 'new caption',
            url: 'http://minio/2.jpg',
          },
        ],
      },
    });
  });

  it('creates the next version of the content when a message was edited', async () => {
    const result = await sync.syncTelegramPostMessages({
      ...request,
      messages: [
        { tgId: '10', messageContentId: 'mc-1', deleted: false, edited: true },
        { tgId: '11', messageContentId: 'mc-2', deleted: false, edited: false },
      ],
    });

    // The new version is built on top of the rows of the current one, the
    // edited message points at the row it replaces.
    expect(contentService.updateContentById).toHaveBeenCalledWith({
      id: 'content-v1',
      raw: JSON.stringify({
        files: [
          {
            text: 'new caption',
            url: 'http://minio/2.jpg',
            prevId: 'mc-1',
          },
          { text: 'second message', url: '', prevId: 'mc-2' },
        ],
      }),
      organizationId: 'org-1',
    });

    // The publication points to the new version from now on.
    expect(publicationService.updatePublicationById).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'pub-1',
        contentId: 'content-v2',
        planId: 'plan-1',
        channelId: 'channel-1',
        postId: 'post-1',
        status: 'Published',
      }),
    );

    expect(result.success).toEqual({
      publicationId: 'pub-1',
      contentId: 'content-v2',
      changed: true,
      messages: [
        { tgId: '10', messageContentId: 'next-mc-1' },
        { tgId: '11', messageContentId: 'mc-2' },
      ],
    });
  });

  it('reads the new content of the edited message from telegram-service', async () => {
    await sync.syncTelegramPostMessages({
      ...request,
      messages: [
        { tgId: '10', messageContentId: 'mc-1', deleted: false, edited: true },
      ],
    });

    expect(telegramChannel.getContentFromTgMessagesById).toHaveBeenCalledWith({
      channelId: 'channel-1',
      messageIds: ['10'],
    });
  });

  it('creates the next version without the deleted message and deletes nothing', async () => {
    const result = await sync.syncTelegramPostMessages({
      ...request,
      messages: [
        { tgId: '10', messageContentId: 'mc-1', deleted: true, edited: false },
        { tgId: '11', messageContentId: 'mc-2', deleted: false, edited: false },
      ],
    });

    // The deleted message is not linked into the new version, its row stays
    // in the database.
    expect(contentService.updateContentById).toHaveBeenCalledWith({
      id: 'content-v1',
      raw: JSON.stringify({
        files: [{ text: 'second message', url: '', prevId: 'mc-2' }],
      }),
      organizationId: 'org-1',
    });
    expect(telegramChannel.getContentFromTgMessagesById).not.toHaveBeenCalled();
    expect(result.success?.changed).toBe(true);
    expect(result.success?.messages).toEqual([
      { tgId: '11', messageContentId: 'mc-2' },
    ]);
  });

  it('does not create a version when nothing changed', async () => {
    const result = await sync.syncTelegramPostMessages({
      ...request,
      messages: [
        { tgId: '10', messageContentId: 'mc-1', deleted: false, edited: false },
        { tgId: '11', messageContentId: 'mc-2', deleted: false, edited: false },
      ],
    });

    expect(contentService.updateContentById).not.toHaveBeenCalled();
    expect(publicationService.updatePublicationById).not.toHaveBeenCalled();
    expect(result.success).toEqual({
      publicationId: 'pub-1',
      contentId: 'content-v1',
      changed: false,
      messages: [
        { tgId: '10', messageContentId: 'mc-1' },
        { tgId: '11', messageContentId: 'mc-2' },
      ],
    });
  });

  it('skips the synchronization when the post has no publication', async () => {
    publicationDatabase.getPublicationByPostId.mockResolvedValue(null);

    const result = await sync.syncTelegramPostMessages({
      ...request,
      messages: [
        { tgId: '10', messageContentId: 'mc-1', deleted: false, edited: true },
      ],
    });

    expect(contentService.updateContentById).not.toHaveBeenCalled();
    expect(result.success?.changed).toBe(false);
  });
});
