export default [
  {
    files: ['src/**/*.js', 'tests/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        CustomEvent: 'readonly',
        Element: 'readonly',
        HTMLTemplateElement: 'readonly',
        URL: 'readonly',
        document: 'readonly',
        globalThis: 'readonly',
        localStorage: 'readonly',
        window: 'readonly',
      },
    },
    rules: {
      'no-eval': 'error',
      'no-new-func': 'error',
      'no-constant-condition': 'error',
      'no-duplicate-imports': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  // The transition runtime exposes named handlers to the data-action bridge from HTML templates.
  // Static analysis cannot see those string-dispatched references, so keep lint strict for every module.
  {
    files: ['src/features/legacy-app/**/*.js'],
    rules: { 'no-unused-vars': 'off' },
  },
];
