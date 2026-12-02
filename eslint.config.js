// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'web-build/*'],
  },
  {
    rules: {
      // Patrón intencional: reiniciar estado del formulario cuando cambian las props/params.
      'react-hooks/set-state-in-effect': 'warn',
      // Los "catch (e) {}" vacíos son deliberados (operaciones de mejor esfuerzo).
      'no-unused-vars': ['warn', { caughtErrors: 'none' }],
    },
  },
]);
