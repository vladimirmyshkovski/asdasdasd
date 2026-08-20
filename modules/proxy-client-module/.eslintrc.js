module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: 'tsconfig.json',
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint/eslint-plugin'],
  extends: [
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
  ],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  overrides: [
    {
      files: ['src/providers/*.provider.ts', 'src/providers/*.provider.spec.ts'],
      rules: {
        // External API response fields use snake_case — disable camelCase enforcement
        '@typescript-eslint/naming-convention': 'off',
      },
    },
  ],
  rules: {
    '@typescript-eslint/naming-convention': [
      'error',
      { selector: 'default',      format: ['camelCase'] },
      { selector: 'typeLike',     format: ['PascalCase'] },
      { selector: 'variable',     format: ['camelCase', 'UPPER_CASE', 'PascalCase'] },
      { selector: 'variable',     format: ['camelCase', 'UPPER_CASE'],         leadingUnderscore: 'allow' },
      { selector: 'function',     format: ['camelCase', 'PascalCase'] },
      { selector: 'property',     format: ['camelCase'] },
      { selector: 'method',       format: ['camelCase'] },
      { selector: 'parameter',    format: ['camelCase'],         leadingUnderscore: 'allow' },
      { selector: 'enumMember',   format: ['PascalCase'] },
    ],
    '@typescript-eslint/interface-name-prefix': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
  },
};
