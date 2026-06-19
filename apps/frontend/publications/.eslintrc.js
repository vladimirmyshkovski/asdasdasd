module.exports = {
  // ...
  extends: [
    // ...
    'plugin:astro/recommended'
  ],
  // ...
  overrides: [
    {
      // Define the configuration for `.astro` file.
      files: ['*.astro'],
      // Allows Astro components to be parsed.
      parser: 'astro-eslint-parser',
      // Parse the script in `.astro` as TypeScript by adding the following configuration.
      // It's the setting you need when using TypeScript.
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
    // ...
  ]
};
