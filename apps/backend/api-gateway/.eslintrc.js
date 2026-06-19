module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: 'tsconfig.json',
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint/eslint-plugin', "unused-imports"],
  extends: [
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
  ],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  ignorePatterns: ['.eslintrc.js', '*.d.ts', 'test/**'],
  rules: {
    '@typescript-eslint/naming-convention': [
      'error',
      { selector: 'default',      format: ['camelCase'] },
      { selector: 'typeLike',     format: ['PascalCase'] },
      { selector: 'variable',     format: ['camelCase', 'UPPER_CASE'], leadingUnderscore: 'allow' },
      { selector: 'variable',     format: ['PascalCase'],        modifiers: ['const'], filter: { regex: '^[A-Z]', match: true } },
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
    '@typescript-eslint/no-namespace': 'off',
    '@typescript-eslint/no-empty-function': 'off',
    "@typescript-eslint/no-unused-vars": "off",
    "no-unused-vars": "off",
    "unused-imports/no-unused-imports": "error",
    "unused-imports/no-unused-vars": [
      "warn",
      {
        "vars": "all",
        "varsIgnorePattern": "^_",
        "args": "after-used",
        "argsIgnorePattern": "^_"
      }
    ],
    "sort-imports": [
      "error",
      {
        "ignoreDeclarationSort": true
      }
    ],
  },
};
