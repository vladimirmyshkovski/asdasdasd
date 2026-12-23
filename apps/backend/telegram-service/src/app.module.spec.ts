import { Test } from '@nestjs/testing';

/**
 * Граф зависимостей всего сервиса: Nest собирает его один раз при старте,
 * и любая неразрешённая зависимость валит сервис (а не тест).
 * Тест ловит такую ошибку до деплоя.
 */
describe('AppModule DI', () => {
  it('resolves the providers of the whole service', async () => {
    process.env.NOVU_API_KEY = 'test-api-key';
    process.env.NOVU_SECRET_KEY = 'test-secret-key';
    process.env.MINIO_ACCESS_KEY = 'test-minio-access-key';
    process.env.MINIO_SECRET_KEY = 'test-minio-secret-key';

    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { AppModule } = require('./app.module');

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    expect(moduleRef).toBeDefined();
    await moduleRef.close();
  }, 60000);
});
