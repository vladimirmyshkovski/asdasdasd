/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: true,
  extends: ['plugin:astro/recommended', 'plugin:astro/jsx-a11y-recommended'],
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  parserOptions: {
    tsconfigRootDir: __dirname,
    sourceType: 'module',
    ecmaVersion: 'latest',
  },
  overrides: [
    {
      files: ['*.astro'],
      parser: 'astro-eslint-parser',
      parserOptions: {
        parser: '@typescript-eslint/parser',
        extraFileExtensions: ['.astro'],
      },
    },
    {
      files: ['*.ts', '*.astro'],
      rules: {
        '@typescript-eslint/naming-convention': [
          'error',
          { selector: 'default', format: ['camelCase'] },
          { selector: 'import', format: ['camelCase', 'PascalCase'] },
          { selector: 'typeLike', format: ['PascalCase'] },
          { selector: 'variable', format: ['camelCase', 'UPPER_CASE', 'PascalCase'] },
          { selector: 'function', format: ['camelCase', 'PascalCase'] },
          { selector: 'classProperty', format: ['camelCase'] },
          { selector: 'typeProperty', format: ['camelCase', 'UPPER_CASE'] },
          { selector: 'objectLiteralProperty', format: null },
          { selector: 'method', format: ['camelCase'] },
          { selector: 'parameter', format: ['camelCase'], leadingUnderscore: 'allow' },
          { selector: 'enumMember', format: ['PascalCase'] },
        ],
      },
    },
  ],
};
