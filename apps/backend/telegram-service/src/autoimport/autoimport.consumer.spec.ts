import { AutoImportConsumer } from './autoimport.consumer';
import type { AutoImportDatabaseProvider } from './provider/autoimport.db.provider';
import type { CmsPublicationGrpcProvider } from './provider/cms.grpc.provider';

describe('AutoImportConsumer', () => {
  const cms = {
    autoImportTelegramMessages: jest.fn(),
  };
  const database = {
    setChannelLastImportedTgId: jest.fn(),
  };
  const consumer = new AutoImportConsumer(
    cms as unknown as CmsPublicationGrpcProvider,
    database as unknown as AutoImportDatabaseProvider,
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
});
