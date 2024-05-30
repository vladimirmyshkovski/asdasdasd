import { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  schema: '../../backend/api-gateway/src/schema.gql',
  // this assumes that all your source files are in a top-level `src/` directory - you might need to adjust this to your file structure
  documents: ['src/**/*.{ts,tsx}'],
  generates: {
    './src/graphql/': {
      preset: 'client',
      plugins: [
        'typescript',
        'typescript-operations',
        // 'typescript-react-apollo',
        // 'typescript-generic-sdk',
        'typescript-resolvers',
        'named-operations-object',
        'typed-document-node',
        'typescript-graphql-request'
        // 'ts-graphql-plugin',
      ],
      presetConfig: {
        gqlTagName: 'gql'
      },
      config: {
        useIndexSignature: true,
        useTypeImports: true,
        rawRequest: true
      }
    }
  },
  ignoreNoDocuments: true
};

export default config;
