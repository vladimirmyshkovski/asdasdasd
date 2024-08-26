import { ConsoleLogger } from '@nestjs/common';

export const logger = process.env.NODE_ENV?.startsWith('dev')
  ? new ConsoleLogger('TelegramAppService')
  : new ConsoleLogger('TelegramAppService'); // newLogger('TelegramService');

//   При выполнении тестов, иногда происходит ошибка:

//   1) presale
//        User buys token with SOL:
//      Error: Account does not exist or has no data DnrnyEghyTeny33D1brcrL544JqT3562xzKn8zLSHb9S
//       at AccountClient.fetch (node_modules/@coral-xyz/anchor/src/program/namespace/account.ts:168:13)
//       at processTicksAndRejections (node:internal/process/task_queues:95:5)
//       at Context.<anonymous> (tests/presale.ts:235:23)

// Однако, если я закомментирую конкретно этот тест, тр та же ошибка возникает при другом тесте.

// Получаешь ли ты подобную ошибку при выполнении тестов?
