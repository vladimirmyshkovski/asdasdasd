jest.mock('@apps/backend/telegram-service/edgeql/queries', () => ({
  updateTelegramAppPhoneCodeHashById: jest.fn(),
  updateTelegramAppPasswordById: jest.fn(),
  updateTelegramAppSessionById: jest.fn(),
  updateTelegramAppActiveById: jest.fn(),
  createTelegramApp: jest.fn(),
  createMultipleChannels: jest.fn(),
  getTelegramAppById: jest.fn(),
  getTelegramAppsByAccount: jest.fn(),
  getTelegramAppsCountByAccount: jest.fn(),
  deleteTelegramAppById: jest.fn(),
  getAllTelegramAppIds: jest.fn(),
}));

import * as queries from '@apps/backend/telegram-service/edgeql/queries';
import { GelService } from '@kvads/gel-module';
import { TelegramAppDatabaseProvider } from './db.provider';
import { TelegramClientProvider } from '../../common/provider/client.provider';

describe('TelegramAppDatabaseProvider', () => {
  const client = {};
  const clientProvider = {
    invalidateByAppId: jest.fn(),
  } as unknown as TelegramClientProvider;
  const provider = new TelegramAppDatabaseProvider(
    {
      client,
    } as unknown as GelService,
    clientProvider,
  );

  beforeEach(() => jest.clearAllMocks());

  it('delegates createTelegramApp', async () => {
    const input = {
      organizationId: '11111111-1111-4111-8111-111111111111',
      phone: '+995599130125',
      apiId: '1',
      apiHash: 'hash',
      password: '',
      sessionString: '',
      phoneCodeHash: '',
    };
    (queries.createTelegramApp as jest.Mock).mockResolvedValueOnce({
      id: 'app-1',
    });

    await expect(provider.createTelegramApp(input as never)).resolves.toEqual({
      id: 'app-1',
    });
    expect(queries.createTelegramApp).toHaveBeenCalledWith(client, input);
  });

  it('returns count=0 instead of null', async () => {
    (queries.getTelegramAppsCountByAccount as jest.Mock).mockResolvedValueOnce(
      null,
    );

    await expect(
      provider.getTelegramAppsCountByAccount({
        organizationId: '11111111-1111-4111-8111-111111111111',
      } as never),
    ).resolves.toEqual({ count: 0 });
  });

  it('updates the session when sessionString is provided', async () => {
    (queries.updateTelegramAppSessionById as jest.Mock).mockResolvedValueOnce({
      id: 'app-1',
    });

    await provider.updateTelegramAppById({
      id: 'app-1',
      organizationId: '11111111-1111-4111-8111-111111111111',
      sessionString: 'session',
    } as never);

    expect(queries.updateTelegramAppSessionById).toHaveBeenCalledWith(client, {
      id: 'app-1',
      organizationId: '11111111-1111-4111-8111-111111111111',
      sessionString: 'session',
    });
    expect(queries.updateTelegramAppPasswordById).not.toHaveBeenCalled();
  });

  it('invalidates the pooled client after the session changed', async () => {
    (queries.updateTelegramAppSessionById as jest.Mock).mockResolvedValueOnce({
      id: 'app-1',
    });

    await provider.updateTelegramAppById({
      id: 'app-1',
      organizationId: '11111111-1111-4111-8111-111111111111',
      sessionString: 'session',
    } as never);

    expect(clientProvider.invalidateByAppId).toHaveBeenCalledWith('app-1');
  });

  it('updates active=false', async () => {
    (queries.updateTelegramAppActiveById as jest.Mock).mockResolvedValueOnce({
      id: 'app-1',
    });

    await provider.updateTelegramAppById({
      id: 'app-1',
      organizationId: '11111111-1111-4111-8111-111111111111',
      active: false,
    } as never);

    expect(queries.updateTelegramAppActiveById).toHaveBeenCalledWith(client, {
      id: 'app-1',
      organizationId: '11111111-1111-4111-8111-111111111111',
      active: false,
    });
  });

  it('returns null when no update field is provided', async () => {
    await expect(
      provider.updateTelegramAppById({
        id: 'app-1',
        organizationId: '11111111-1111-4111-8111-111111111111',
      } as never),
    ).resolves.toBeNull();
  });
});
