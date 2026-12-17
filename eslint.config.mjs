import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import {defineConfig, globalIgnores} from 'eslint/config';
import ts from 'typescript-eslint';
export default defineConfig(
  globalIgnores(['dist/**', '.astro/**', 'test-results/**', 'playwright-report/**']),
  js.configs.recommended,
  ts.configs.recommended,
  astro.configs.recommended,
  astro.configs['jsx-a11y-recommended'],
  {files: ['**/*.astro'], languageOptions: {parserOptions: {parser: ts.parser}}},
  {files: ['scripts/*.mjs'], languageOptions: {globals: {process: 'readonly', URL: 'readonly'}}},
);
