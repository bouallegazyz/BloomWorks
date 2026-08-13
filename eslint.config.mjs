import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';

/**
 * Configuration volontairement centree sur la correction, pas sur le style :
 * le formatage est delegue a Prettier, et une regle purement esthetique qui
 * fait echouer la CI finit toujours par etre desactivee globalement.
 *
 * Extension `.mjs` : la racine du workspace n'a pas `"type": "module"`, et un
 * `eslint.config.js` en syntaxe ESM y declenchait un avertissement Node
 * (MODULE_TYPELESS_PACKAGE_JSON) a chaque execution.
 */
export default [
  {
    ignores: ['**/node_modules/**', '**/dist/**', 'coverage/**', 'server/uploads/**'],
  },

  js.configs.recommended,

  // --- Serveur : Node, ESM -------------------------------------------------
  {
    files: ['server/**/*.js', 'scripts/**/*.{js,mjs}', 'eslint.config.mjs'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      'no-unused-vars': [
        'error',
        // Convention du projet : un parametre ignore est prefixe d'un underscore
        // (`_req`, `_next`), notamment dans les middlewares Express.
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'smart'],
      'no-return-await': 'error',
    },
  },

  // --- Scripts et seed : la sortie console est leur raison d'etre -----------
  {
    files: ['scripts/**/*.{js,mjs}', 'server/scripts/**/*.js'],
    rules: {
      'no-console': 'off',
    },
  },

  // --- Tests : globals du runner node:test ---------------------------------
  {
    files: ['server/test/**/*.js'],
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      'no-console': 'off',
    },
  },

  // --- Client : navigateur, JSX --------------------------------------------
  {
    files: ['client/**/*.{js,jsx}'],
    plugins: { react },
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.browser },
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      // Sans cette regle, `no-unused-vars` ne voit pas les references faites
      // depuis le JSX : tout composant importe puis utilise uniquement en
      // balise (`<motion.div>`, `<Loader />`) etait signale a tort.
      'react/jsx-uses-vars': 'error',
      'react/jsx-uses-react': 'error',
      'no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
    },
  },
];
