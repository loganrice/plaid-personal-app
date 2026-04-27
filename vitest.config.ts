import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests-local/**/*.test.ts'],
    coverage: {
      reporter: ['text', 'html'],
    },
  },
});
