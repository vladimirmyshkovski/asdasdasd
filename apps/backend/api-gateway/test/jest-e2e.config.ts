import type { Config } from 'jest';

const config: Config = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testEnvironment: 'node',
  testRegex: '.e2e-spec.ts$',
  transform: {
    // Runtime imports of gateway source use moduleNameMapper; type-checking
    // of src is done by Quality Gate, not by the e2e transformer.
    '^.+\\.ts$': ['ts-jest', { diagnostics: false }],
  },
  moduleNameMapper: {
    '^@api/(.*)$': '<rootDir>/../src/$1',
    '^@auth$': '<rootDir>/../src/auth/index.ts',
    '^@auth/(.*)$': '<rootDir>/../src/auth/$1',
    '^@common$': '<rootDir>/../src/common/index.ts',
    '^@common/(.*)$': '<rootDir>/../src/common/$1',
    '^@proto/(.*)$': '<rootDir>/../../../../libs/proto/src/target/$1',
    // In-process resolver tests import gateway source that depends on the
    // workspace package. Its committed dist is used so `pnpm test:e2e` does
    // not require a prior build:sequential.
    '^@kvads/common-module$':
      '<rootDir>/../../../../modules/common-module/dist',
    '^@kvads/proto/package.json$':
      '<rootDir>/../../../../libs/proto/package.json',
    '^@kvads/proto/target/(.*)$':
      '<rootDir>/../../../../libs/proto/src/target/$1',
    '^@kvads/proto$': '<rootDir>/../../../../libs/proto/src',
  },
  testTimeout: 30000,
  maxWorkers: 1,
};

export default config;