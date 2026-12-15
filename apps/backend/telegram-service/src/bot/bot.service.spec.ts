import { TelegramBotService } from './bot.service';
import type { TelegramBotDatabaseProvider } from './providers/db.provider';

describe('TelegramBotService', () => {
  const db = {
    createTelegramBot: jest.fn(),
    getTelegramBotById: jest.fn(),
    getTelegramBotsByAccount: jest.fn(),
    getTelegramBotsCountByAccount: jest.fn(),
    updateTelegramBot: jest.fn(),
    deleteTelegramBot: jest.fn(),
  } as unknown as TelegramBotDatabaseProvider;
  const service = new TelegramBotService(db);

  beforeEach(() => jest.clearAllMocks());

  it('delegates createTelegramBot', async () => {
    jest
      .spyOn(db, 'createTelegramBot')
      .mockResolvedValueOnce({ id: 'bot-1' } as never);
    const input = {
      organizationId: 'org-1',
      name: 'bot',
      token: 'token',
    };

    await expect(service.createTelegramBot(input)).resolves.toEqual({
      id: 'bot-1',
    });
    expect(db.createTelegramBot).toHaveBeenCalledWith(input);
  });

  it('returns null when the bot does not exist', async () => {
    jest.spyOn(db, 'getTelegramBotById').mockResolvedValueOnce(null);

    await expect(
      service.getTelegramBotById({ id: 'missing', organizationId: 'org-1' }),
    ).resolves.toBeNull();
  });

  it('delegates getTelegramBotsCountByAccount', async () => {
    jest.spyOn(db, 'getTelegramBotsCountByAccount').mockResolvedValueOnce(2);

    await expect(
      service.getTelegramBotsCountByAccount({ organizationId: 'org-1' }),
    ).resolves.toBe(2);
  });

  it('updates a bot and returns null when it is missing', async () => {
    const input = {
      id: 'bot-1',
      organizationId: 'org-1',
      name: 'renamed',
      token: '',
    };
    jest.spyOn(db, 'updateTelegramBot').mockResolvedValueOnce({ id: 'bot-1' });
    await expect(service.updateTelegramBot(input)).resolves.toEqual({
      id: 'bot-1',
    });
    expect(db.updateTelegramBot).toHaveBeenCalledWith(input);

    jest.spyOn(db, 'updateTelegramBot').mockResolvedValueOnce(null);
    await expect(service.updateTelegramBot(input)).resolves.toBeNull();
  });

  it('deletes a bot and returns null when it is missing', async () => {
    const input = { id: 'bot-1', organizationId: 'org-1' };
    jest.spyOn(db, 'deleteTelegramBot').mockResolvedValueOnce({ id: 'bot-1' });
    await expect(service.deleteTelegramBot(input)).resolves.toEqual({
      id: 'bot-1',
    });
    expect(db.deleteTelegramBot).toHaveBeenCalledWith(input);

    jest.spyOn(db, 'deleteTelegramBot').mockResolvedValueOnce(null);
    await expect(service.deleteTelegramBot(input)).resolves.toBeNull();
  });

  it('delegates getTelegramBotsByAccount', async () => {
    const bots = [{ id: 'bot-1', organizationId: 'org-1', name: 'bot' }];
    jest
      .spyOn(db, 'getTelegramBotsByAccount')
      .mockResolvedValueOnce(bots as never);

    await expect(
      service.getTelegramBotsByAccount({ organizationId: 'org-1' }),
    ).resolves.toEqual(bots);
    expect(db.getTelegramBotsByAccount).toHaveBeenCalledWith({
      organizationId: 'org-1',
    });
  });
});
