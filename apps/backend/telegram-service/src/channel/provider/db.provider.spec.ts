jest.mock('@apps/backend/telegram-service/edgeql/queries', () => ({
  createTelegramChannels: jest.fn(),
  getExistingChannels: jest.fn(),
  getTelegramChannelById: jest.fn(),
  getTelegramChannelByUsername: jest.fn(),
  getTelegramChannelsByAccount: jest.fn(),
  getTelegramChannelsCountByAccount: jest.fn(),
  getTelegramChannelsByAppId: jest.fn(),
  updateTelegramChannelById: jest.fn(),
  deleteTelegramChannelById: jest.fn(),
  createTelegramChannel: jest.fn(),
  getTelegramChannelInfoByChannelId: jest.fn(),
  createTelegramChannelInfo: jest.fn(),
}));

import * as queries from '@apps/backend/telegram-service/edgeql/queries';
import { GelService } from '@kvads/gel-module';
import { TelegramChannelDatabaseProvider } from './db.provider';

describe('TelegramChannelDatabaseProvider', () => {
  const client = {};
  const provider = new TelegramChannelDatabaseProvider({
    client,
  } as unknown as GelService);

  beforeEach(() => jest.clearAllMocks());

  it('returns channels from the account query', async () => {
    const channels = [{ id: 'channel-1' }];
    (queries.getTelegramChannelsByAccount as jest.Mock).mockResolvedValueOnce(
      channels,
    );

    await expect(
      provider.getTelegramChannelsByAccount({
        organizationId: '11111111-1111-4111-8111-111111111111',
      } as never),
    ).resolves.toEqual(channels);
  });

  it('returns count=0 instead of null', async () => {
    (
      queries.getTelegramChannelsCountByAccount as jest.Mock
    ).mockResolvedValueOnce(null);

    await expect(
      provider.getTelegramChannelsCountByAccount({
        organizationId: '11111111-1111-4111-8111-111111111111',
      } as never),
    ).resolves.toEqual({ count: 0 });
  });

  it('delegates update and delete', async () => {
    (queries.updateTelegramChannelById as jest.Mock).mockResolvedValueOnce({
      id: 'channel-1',
    });
    (queries.deleteTelegramChannelById as jest.Mock).mockResolvedValueOnce({
      id: 'channel-1',
    });
    const update = {
      id: 'channel-1',
      organizationId: '11111111-1111-4111-8111-111111111111',
    };

    await expect(
      provider.updateTelegramChannelById(update as never),
    ).resolves.toEqual({
      id: 'channel-1',
    });
    await expect(
      provider.deleteTelegramChannelById(update as never),
    ).resolves.toEqual({ id: 'channel-1' });
    expect(queries.updateTelegramChannelById).toHaveBeenCalledWith(
      client,
      update,
    );
    expect(queries.deleteTelegramChannelById).toHaveBeenCalledWith(
      client,
      update,
    );
  });

  it('delegates createTelegramChannel', async () => {
    (queries.createTelegramChannel as jest.Mock).mockResolvedValueOnce({
      id: 'channel-1',
    });
    const input = {
      appId: '11111111-1111-4111-8111-111111111111',
      username: 'channel',
      raw: {},
      selected: false,
      channelId: '1',
      accessHash: 'hash',
    };

    await expect(
      provider.createTelegramChannel(input as never),
    ).resolves.toEqual({
      id: 'channel-1',
    });
    expect(queries.createTelegramChannel).toHaveBeenCalledWith(client, input);
  });
});
