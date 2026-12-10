import { PublicationImporter } from './publication.importer';
import type { TelegramChannelGrpcServiseProvider } from '../provider/grcp.channel.provider';
import type { TelegramPostGrpcServiseProvider } from '../provider/grpc.app.provider';
import type { ContentService } from '../../content/content.service';
import type { PlanService } from '../../plan/plan.service';
import type { PublicationDatabaseProvider } from '../provider/db.provider';

describe('PublicationImporter', () => {
  const telegramChannel = {
    getContentFromTgMessagesById: jest.fn(),
    getTelegramChannelById: jest.fn(),
  };
  const telegramPost = {
    createPost: jest.fn(),
    getTelegramPostIdsByTgIds: jest.fn(),
  };
  const contentService = {
    createContent: jest.fn(),
    getContentById: jest.fn(),
    handleGetContentErrors: jest.fn(),
  };
  const planService = {
    createPlan: jest.fn(),
  };
  const publicationDatabase = {
    createPublication: jest.fn(),
    getPublicationByPostId: jest.fn(),
  };

  const importer = new PublicationImporter(
    telegramChannel as unknown as TelegramChannelGrpcServiseProvider,
    telegramPost as unknown as TelegramPostGrpcServiseProvider,
    contentService as unknown as ContentService,
    planService as unknown as PlanService,
    publicationDatabase as unknown as PublicationDatabaseProvider,
  );

  const request = {
    channelId: 'channel-1',
    messageIds: ['10', '11'],
    organizationId: 'org-1',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    telegramChannel.getContentFromTgMessagesById.mockResolvedValue({
      success: {
        messageContents: [
          { id: 'content-1', tgId: '10' },
          { id: 'content-2', tgId: '11' },
        ],
      },
    });
    contentService.createContent.mockResolvedValue({
      success: { id: 'content-version-1' },
    });
    contentService.getContentById.mockResolvedValue({ success: { id: 'x' } });
    contentService.handleGetContentErrors.mockResolvedValue({
      id: 'content-version-1',
      raw: JSON.stringify([{ id: 'content-1' }, { id: 'content-2' }]),
    });
    telegramChannel.getTelegramChannelById.mockResolvedValue({
      success: { username: 'channel' },
    });
    telegramPost.createPost.mockResolvedValue({ success: { id: 'post-1' } });
    planService.createPlan.mockResolvedValue({ success: { id: 'plan-1' } });
    publicationDatabase.createPublication.mockResolvedValue({ id: 'pub-1' });
  });

  it('creates a publication for a new group of messages', async () => {
    telegramPost.getTelegramPostIdsByTgIds.mockResolvedValue({
      success: { postIds: [] },
    });

    const result = await importer.autoImportTelegramMessages(request);

    expect(result).toEqual({
      success: {
        publicationId: 'pub-1',
        postId: 'post-1',
        alreadyImported: false,
      },
    });
    expect(publicationDatabase.createPublication).toHaveBeenCalledWith(
      expect.objectContaining({
        postId: 'post-1',
        contentId: 'content-version-1',
        planId: 'plan-1',
        status: 'Published',
        autoImported: true,
      }),
    );
  });

  it('returns the existing publication when the messages were imported before', async () => {
    telegramPost.getTelegramPostIdsByTgIds.mockResolvedValue({
      success: { postIds: ['post-1'] },
    });
    publicationDatabase.getPublicationByPostId.mockResolvedValue({
      id: 'pub-1',
    } as never);

    const result = await importer.autoImportTelegramMessages(request);

    expect(result).toEqual({
      success: {
        publicationId: 'pub-1',
        postId: 'post-1',
        alreadyImported: true,
      },
    });
    expect(publicationDatabase.createPublication).not.toHaveBeenCalled();
  });

  it('imports the messages when the post has no publication yet', async () => {
    telegramPost.getTelegramPostIdsByTgIds.mockResolvedValue({
      success: { postIds: ['post-1'] },
    });
    publicationDatabase.getPublicationByPostId.mockResolvedValue(null);

    const result = await importer.autoImportTelegramMessages(request);

    expect(result.success?.alreadyImported).toBe(false);
    expect(publicationDatabase.createPublication).toHaveBeenCalled();
  });

  it('marks a manual import as not auto imported', async () => {
    telegramPost.getTelegramPostIdsByTgIds.mockResolvedValue({
      success: { postIds: [] },
    });

    await importer.fromTgMessagesToPublication({
      ...request,
      groupedId: undefined,
      planName: '',
    });

    expect(publicationDatabase.createPublication).toHaveBeenCalledWith(
      expect.objectContaining({ autoImported: false }),
    );
  });
});
