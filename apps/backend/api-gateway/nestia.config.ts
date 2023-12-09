import { INestiaConfig } from '@nestia/sdk';

export const NESTIA_CONFIG: INestiaConfig = {
  input: {
    include: ['src/auth/**/*.controller.ts'],
    // exclude: ['apps/page-service/**/*', 'apps/user-service/**/*'],
  },
  output: 'src/api',
  json: false,
  swagger: {
    output: './swagger.json',
  },
};
export default NESTIA_CONFIG;
