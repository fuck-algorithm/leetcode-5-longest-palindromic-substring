import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/__tests__/**/*.test.ts', 'src/__tests__/**/*.test.tsx'],
    exclude: ['tests/e2e/**'],
    coverage: {
      provider: 'v8',
      include: ['src/algorithms/**/*.ts', 'src/utils/canvasZoom.ts', 'src/utils/codeLanguages.ts', 'src/utils/githubStars.ts', 'src/utils/inputController.ts', 'src/utils/preferences.ts', 'src/utils/validation.ts'],
      exclude: [],
      reporter: ['text', 'json-summary'],
      thresholds: { lines: 60, functions: 60, branches: 50 },
    },
  },
});
