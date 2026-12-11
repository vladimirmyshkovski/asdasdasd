import { Test } from '@nestjs/testing';
import { NovuService } from '@kvads/novu-module';

/**
 * Граф зависимостей всего сервиса: Nest собирает его один раз при старте,
 * и любая неразрешённая зависимость валит сервис (а не тест).
 * Тест ловит такую ошибку до деплоя.
 *
 * Novu подключается без credentials (локальная разработка, CI, стенды без
 * NOVU_API_KEY) — значит DI-граф должен собираться без ключей, а ошибка
 * возникать только в момент отправки уведомления.
 */
describe('AppModule DI', () => {
  const savedApiKey = process.env.NOVU_API_KEY;
  const savedSecretKey = process.env.NOVU_SECRET_KEY;

  beforeEach(() => {
    delete process.env.NOVU_API_KEY;
    delete process.env.NOVU_SECRET_KEY;
  });

  afterEach(() => {
    if (savedApiKey === undefined) {
      delete process.env.NOVU_API_KEY;
    } else {
      process.env.NOVU_API_KEY = savedApiKey;
    }

    if (savedSecretKey === undefined) {
      delete process.env.NOVU_SECRET_KEY;
    } else {
      process.env.NOVU_SECRET_KEY = savedSecretKey;
    }
  });

  it('resolves the providers of the whole service without Novu credentials', async () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { AppModule } = require('./app.module');

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    expect(moduleRef).toBeDefined();
    await moduleRef.close();
  }, 60000);

  it('fails only when a notification is actually sent', async () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { AppModule } = require('./app.module');

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    const novuService = moduleRef.get(NovuService);

    expect(() => novuService.getClient()).toThrow(/NOVU_SECRET_KEY/);

    await moduleRef.close();
  }, 60000);
});
