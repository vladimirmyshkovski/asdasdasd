"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config = {
    schema: '../../apps/backend/api-gateway/src/schema.gql',
    documents: ['src/api/**/*.{ts,tsx}'],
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
exports.default = config;
//# sourceMappingURL=codegen.js.map