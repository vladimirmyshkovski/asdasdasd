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
  },
  testTimeout: 30000,
  maxWorkers: 1,
};

export default config;