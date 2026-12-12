import { PublicationPublisherService } from './publication.publisher.service';

const ORG = '11111111-1111-4111-8111-111111111111';

describe('PublicationPublisherService', () => {
  function build(publication: Record<string, unknown>) {
    const publicationDatabaseProvider = {
      updatePublicationById: jest.fn().mockResolvedValue({ id: 'pub-1' }),
    };
    const publicationCrudService = {
      getPublicationById: jest.fn().mockResolvedValue(publication),
      updatePublicationById: jest.fn().mockResolvedValue({ id: 'pub-1' }),
    };
    const telegram = {
      getTelegramChannelById: jest.fn().mockResolvedValue({ success: {} }),
      publishPost: jest
        .fn()
        .mockResolvedValue({ success: { postId: 'post-9' } }),
      deletePost: jest
        .fn()
        .mockResolvedValue({ success: { deletedMessagesAmount: 3 } }),
    };
    const contentService = {
      getContentById: jest.fn().mockResolvedValue({ success: { raw: '[]' } }),
    };
    const auditLog = { recordAction: jest.fn().mockResolvedValue(undefined) };

    const service = new PublicationPublisherService(
      publicationDatabaseProvider as never,
      publicationCrudService as never,
      telegram as never,
      contentService as never,
      auditLog as never,
    );
    return { service, auditLog, telegram, publicationDatabaseProvider };
  }

  const publication = {
    id: 'pub-1',
    organizationId: ORG,
    channelId: 'channel-1',
    postId: undefined,
    startDate: null,
    endDate: null,
    plan: { id: 'plan-1' },
    content: { id: 'content-1' },
  };

  it('publishes the post and records the audit row', async () => {
    const { service, auditLog, publicationDatabaseProvider } =
      build(publication);

    const result = await service.publishPublicationById({
      id: 'pub-1',
      organizationId: ORG,
    });

    expect(result).toEqual({ success: { id: 'post-9' } });
    expect(
      publicationDatabaseProvider.updatePublicationById,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'pub-1',
        postId: 'post-9',
        status: 'Published',
      }),
    );
    expect(auditLog.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'PublicationPublish',
        resourceId: 'pub-1',
        metadata: { postId: 'post-9' },
      }),
    );
  });

  it('unpublishes, deletes the post and records the audit row', async () => {
    const { service, auditLog, telegram } = build({
      ...publication,
      postId: 'post-9',
    });

    const result = await service.unpublishPublicationById({
      id: 'pub-1',
      organizationId: ORG,
    });

    expect(result).toEqual({ success: { deletedMessagesAmount: 3 } });
    expect(telegram.deletePost).toHaveBeenCalledWith({ postId: 'post-9' });
    expect(auditLog.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'PublicationUnpublish',
        metadata: { deletedMessagesAmount: 3 },
      }),
    );
  });

  it('records an unpublish without a post as hadPost false', async () => {
    const { service, auditLog, telegram } = build(publication);

    const result = await service.unpublishPublicationById({
      id: 'pub-1',
      organizationId: ORG,
    });

    expect(result).toEqual({ success: { deletedMessagesAmount: 0 } });
    expect(telegram.deletePost).not.toHaveBeenCalled();
    expect(auditLog.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'PublicationUnpublish',
        metadata: { hadPost: false },
      }),
    );
  });
});
