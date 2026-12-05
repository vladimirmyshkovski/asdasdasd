import type { Config } from 'jest';

const config: Config = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testEnvironment: 'node',
  testRegex: '.e2e-spec.ts$',
  transform: { '^.+\\.ts$': 'ts-jest' },
  moduleNameMapper: {
    '^@api/(.*)$': '<rootDir>/../src/$1',
    '^@auth$': '<rootDir>/../src/auth/index.ts',
    '^@auth/(.*)$': '<rootDir>/../src/auth/$1',
    '^@common$': '<rootDir>/../src/common/index.ts',
    '^@common/(.*)$': '<rootDir>/../src/common/$1',
    '^@proto/(.*)$': '<rootDir>/../../../../libs/proto/src/target/$1',
  },
  testTimeout: 30000,
  maxWorkers: 1,
};

export default config;