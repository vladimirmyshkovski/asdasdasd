import { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  schema: '../../apps/backend/api-gateway/src/schema.gql',
  // this assumes that all your source files are in a top-level `src/` directory - you might need to adjust this to your file structure
  documents: ['src/api/queries/**/*.{ts,tsx}', 'src/api/mutations/**/*.{ts,tsx}'],
  generates: {
    './src/__generated__/': {
      preset: 'client',
      plugins: [],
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
