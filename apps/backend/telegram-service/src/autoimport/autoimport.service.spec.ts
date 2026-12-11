import { AutoImportService } from './autoimport.service';

describe('AutoImportService', () => {
  const queue = {
    add: jest.fn(),
  };
  const service = new AutoImportService(queue as never);

  beforeEach(() => jest.clearAllMocks());

  it('builds a deterministic job id for a plain message', () => {
    expect(service.buildJobId('channel-1', 'msg-42')).toBe(
      'autoimport:channel-1:msg-42',
    );
  });

  it('uses the album id as the key of an album', () => {
    expect(service.buildGroupKey(['10', '11', '12'], 'album-7')).toBe(
      'album-album-7',
    );
  });

  it('uses the highest message id as the key of a plain message', () => {
    expect(service.buildGroupKey(['10', '12', '11'])).toBe('msg-12');
  });

  it('enqueues the import with a deterministic job id', async () => {
    queue.add.mockResolvedValueOnce({ id: 'autoimport:channel-1:msg-12' });

    await service.enqueue({
      channelId: 'channel-1',
      organizationId: 'org-1',
      messageIds: ['10', '11', '12'],
    });

    expect(queue.add).toHaveBeenCalledWith(
      'import',
      {
        channelId: 'channel-1',
        organizationId: 'org-1',
        messageIds: ['10', '11', '12'],
      },
      expect.objectContaining({
        jobId: 'autoimport:channel-1:msg-12',
      }),
    );
  });
});
