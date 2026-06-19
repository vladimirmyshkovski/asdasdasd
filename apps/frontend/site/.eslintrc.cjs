/** @type {import("eslint").Linter.Config} */
module.exports = {
  extends: ['plugin:astro/recommended'],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    tsconfigRootDir: __dirname,
    sourceType: 'module',
    ecmaVersion: 'latest'
  },
  overrides: [
    {
      files: ['*.astro'],
      parser: 'astro-eslint-parser',
      parserOptions: {
        parser: '@typescript-eslint/parser',
        extraFileExtensions: ['.astro']
      },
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
        // override/add rules settings here, such as:
        // "astro/no-set-html-directive": "error"
      }
    }
  ]
}
