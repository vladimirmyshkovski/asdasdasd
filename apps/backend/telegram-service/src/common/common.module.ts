import { Module } from '@nestjs/common';
import { TelegramClientProvider } from './provider/client.provider';

/**
 * Общие инфраструктурные провайдеры telegram-service.
 *
 * `TelegramClientProvider` (пул MTProto-клиентов) живёт здесь, а не в
 * доменных модулях, чтобы во всём процессе существовал ровно **один** пул.
 * Раньше провайдер был объявлен и в `TelegramAppModule`, и в
 * `TelegramChannelModule` — Nest создаёт свой инстанс для каждого модуля,
 * где провайдер объявлен, то есть клиенты одного аккаунта могли оказаться в
 * двух независимых пулах (два MTProto-подключения с одной сессией).
 */
@Module({
  providers: [TelegramClientProvider],
  exports: [TelegramClientProvider],
})
export class CommonModule {}
