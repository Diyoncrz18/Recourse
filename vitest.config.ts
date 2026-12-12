import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  // passWithNoTests: belum ada uji di kerangka awal; uji pertama datang di fase 1 Task 1.
  test: { environment: 'node', include: ['tests/**/*.test.ts'], passWithNoTests: true },
});
