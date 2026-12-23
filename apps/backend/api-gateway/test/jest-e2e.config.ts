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
    // workspace package. Point at its sources: the committed dist is partial
    // (no logger.decorator.js) and CI e2e does not run a prior build.
    '^@kvads/common-module$':
      '<rootDir>/../../../../modules/common-module/lib',
    '^@kvads/minio-client-module$':
      '<rootDir>/../../../../modules/minio-client-module/lib',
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