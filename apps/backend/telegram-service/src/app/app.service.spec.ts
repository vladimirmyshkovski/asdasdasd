import { TelegramAppService } from './app.service';
import type { TelegramAppDatabaseProvider } from './provider';
import type { TelegramClientProvider } from '../common/provider/client.provider';
import { TelegramAppServiceErrorCode } from '@kvads/proto/target/telegram/app.pb';

describe('TelegramAppService.updateTelegramApp', () => {
  const current = {
    organizationId: 'org-1',
    phone: '+10000000000',
    apiId: '12345',
    apiHash: 'hash-1',
    password: 'secret',
    sessionString: 'session',
    active: true,
  };

  function build() {
    const database = {
      getTelegramAppById: jest.fn().mockResolvedValue(current),
      updateTelegramApp: jest.fn().mockResolvedValue({ id: 'app-1' }),
    };
    const client = {
      invalidateByAppId: jest.fn().mockResolvedValue(undefined),
    };
    const service = new TelegramAppService(
      {} as never,
      client as unknown as TelegramClientProvider,
      {} as never,
      database as unknown as TelegramAppDatabaseProvider,
      {} as never,
    );
    return { service, database, client };
  }

  it('returns not found when the app is missing', async () => {
    const { service, database } = build();
    database.getTelegramAppById.mockResolvedValueOnce(null);

    const response = await service.updateTelegramApp({
      id: 'app-1',
      organizationId: 'org-1',
    });

    expect(response.error?.code).toBe(
      TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
    );
    expect(database.updateTelegramApp).not.toHaveBeenCalled();
  });

  it('changing only the password keeps the session and activity', async () => {
    const { service, database, client } = build();

    const response = await service.updateTelegramApp({
      id: 'app-1',
      organizationId: 'org-1',
      password: 'new-secret',
    });

    expect(database.updateTelegramApp).toHaveBeenCalledWith({
      id: 'app-1',
      organizationId: 'org-1',
      phone: current.phone,
      apiId: current.apiId,
      apiHash: current.apiHash,
      password: 'new-secret',
      sessionString: 'session',
      active: true,
    });
    expect(client.invalidateByAppId).not.toHaveBeenCalled();
    expect(response.success?.active).toBe(true);
  });

  it('changing credentials resets the session and deactivates the app', async () => {
    const { service, database, client } = build();

    const response = await service.updateTelegramApp({
      id: 'app-1',
      organizationId: 'org-1',
      apiHash: 'hash-2',
    });

    expect(database.updateTelegramApp).toHaveBeenCalledWith(
      expect.objectContaining({
        apiHash: 'hash-2',
        sessionString: '',
        active: false,
      }),
    );
    expect(client.invalidateByAppId).toHaveBeenCalledWith('app-1');
    expect(response.success?.active).toBe(false);
  });
});
