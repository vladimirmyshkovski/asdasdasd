import { registerAs } from '@nestjs/config';
import { IproyalConfig } from './configuration.interface';

export const iproyalConfig = registerAs(
  'iproyal',
  (): IproyalConfig => ({
    apiKey: process.env.IPROYAL_API_KEY ?? '',
    baseUrl:
      process.env.IPROYAL_BASE_URL ?? 'https://api.iproyal.com/v1',
  }),
);
