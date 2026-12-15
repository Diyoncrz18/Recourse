import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  // Uji basis data menyalakan PGlite dan menjalankan migrasi tiap uji, 3 sampai 6 detik, melewati batas bawaan 5 detik.
  test: { environment: 'node', include: ['tests/**/*.test.ts'], testTimeout: 20_000 },
});
