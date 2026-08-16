import { registerAs } from '@nestjs/config';
import { AsocksConfig } from './configuration.interface';

export const asocksConfig = registerAs(
  'asocks',
  (): AsocksConfig => ({
    apiKey: process.env.ASOCKS_API_KEY ?? '',
    baseUrl:
      process.env.ASOCKS_BASE_URL ?? 'https://api.asocks.com/v2',
  }),
);
