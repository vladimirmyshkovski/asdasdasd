/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: true,
  extends: ['plugin:astro/recommended', 'plugin:astro/jsx-a11y-recommended'],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    sourceType: 'module',
    ecmaVersion: 'latest',
  },
  rules: {
    // Debug logging shipped to production; errors/warnings are intentional.
    'no-console': ['error', { allow: ['error', 'warn'] }],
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
  ],
  ignorePatterns: ['dist', '.astro', 'node_modules'],
};
