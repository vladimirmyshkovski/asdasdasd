import { Test } from '@nestjs/testing';
import { ScheduleModule } from '@nestjs/schedule';
import { TelegramAuthModule } from './auth.module';

/**
 * `TelegramAuthModule` объявляет `TelegramAppDatabaseProvider`, который
 * инжектит `TelegramClientProvider` из `CommonModule`. Если модуль не
 * импортирует `CommonModule`, Nest падает на старте сервиса с
 * `UnknownDependenciesException` — этот тест ловит такую ошибку до деплоя.
 */
describe('TelegramAuthModule DI', () => {
  it('resolves the providers of the module', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ScheduleModule.forRoot(), TelegramAuthModule],
    }).compile();

    expect(moduleRef).toBeDefined();
    await moduleRef.close();
  }, 60000);
});
