import { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  schema: '../../backend/api-gateway/src/schema.gql',
  // this assumes that all your source files are in a top-level `src/` directory - you might need to adjust this to your file structure
  documents: ['src/asd/**/*.{ts,tsx}'],
  generates: {
    './src/graphql/': {
      preset: 'client',
      plugins: [
        // 'typescript'
        // 'typescript-common',
        // 'typescript-client',
        // 'typescript-operations',
        // 'typescript-react-apollo'
      ],
      presetConfig: {
        gqlTagName: 'gql'
      },
      config: {
        withHOC: true,
        withHooks: true,
        addDocBlocks: true
      }
    }
  },
  ignoreNoDocuments: false
};

export default config;
