import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // components/ui/* thinly re-export Radix primitives under local names (e.g.
      // `export const Dialog = DialogPrimitive.Root`) alongside real components in the same
      // file — that's the standard shadcn/ui shape, and it's what this option exists for.
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
])
