const path = require('path');
const REPO_ROOT = path.resolve(__dirname, '../../../../');

module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: path.resolve(__dirname, '..'),
  testEnvironment: 'node',
  testRegex: '.e2e-spec.ts$',
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: 'tsconfig.test.json' }],
  },
  testTimeout: 30000,
  maxWorkers: 1,
  setupFiles: ['<rootDir>/test/jest.setup.js'],
  moduleNameMapper: {
    '^@edgeql/queries$': '<rootDir>/test/helpers/edgeql-queries-stub.ts',
    '^@kvads/gel-module$': path.resolve(REPO_ROOT, 'modules/gel-module/lib'),
    '^@kvads/common-module$': path.resolve(REPO_ROOT, 'modules/common-module/lib'),
    '^@kvads/logger-module$': path.resolve(REPO_ROOT, 'modules/logger-module/lib'),
    '^@kvads/sentry-module$': path.resolve(REPO_ROOT, 'modules/sentry-module/lib'),
    '^@kvads/proto/target/(.*)$': path.resolve(REPO_ROOT, 'libs/proto/src/target/$1'),
    '^@kvads/proto$': path.resolve(REPO_ROOT, 'libs/proto/src'),
  },
};
