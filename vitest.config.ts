import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Uji basis data menyalakan PGlite dan menjalankan migrasi tiap uji, 3 sampai 6 detik, melewati batas bawaan 5 detik.
    testTimeout: 20_000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // Pool pg produksi. Uji memakai PGlite lewat tests/bantuan/db.ts, jadi berkas ini tidak pernah dijalankan uji.
      exclude: ['src/db/klien.ts'],
      reporter: ['text-summary', 'text'],
      // Ambang hanya boleh naik, tidak pernah diturunkan supaya PR lolos.
      thresholds: {
        // Lantai angka 21 Desember 2026 sesudah PR #71 masuk: 96,54, 91,71, 94,26, 98,71.
        statements: 96,
        branches: 91,
        functions: 94,
        lines: 98,
        // branches 86, bukan 90: cabang cadangan `??` di riwayat.ts belum terjangkau uji (20 Desember 2026: 86,66%).
        'src/inti/**': { statements: 90, branches: 86, functions: 90, lines: 90 },
      },
    },
  },
});
