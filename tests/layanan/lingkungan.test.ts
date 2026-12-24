import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { buatLingkungan, modelUtama } from '@/layanan/lingkungan';

vi.mock('@/db/klien', () => ({ db: {} }));

beforeEach(() => {
  vi.stubEnv('APP_URL', 'http://uji.local');
  for (const nama of ['LLM_URL', 'LLM_API_KEY', 'LLM_MODEL']) vi.stubEnv(nama, undefined);
});
afterEach(() => vi.unstubAllEnvs());

test('model utama dibaca dari LLM_MODEL, dan ditandai belum-diisi selama kosong', () => {
  expect(modelUtama()).toBe('belum-diisi');
  vi.stubEnv('LLM_MODEL', 'gc/model-uji');
  expect(modelUtama()).toBe('gc/model-uji');
  vi.stubEnv('LLM_MODEL', ' gc/model-uji\n');
  expect(modelUtama()).toBe('gc/model-uji');
});

test('lingkungan bisa dibuat tanpa variabel model, dan model baru menuntutnya saat dipakai', () => {
  const l = buatLingkungan({ sim_kunci_api: 'x' });
  expect(() => l.model).toThrow('LLM_URL belum diisi.');
  vi.stubEnv('LLM_URL', 'http://localhost:20128');
  expect(() => l.model).toThrow('LLM_API_KEY belum diisi.');
  vi.stubEnv('LLM_API_KEY', 'sk-uji');
  expect(l.model.giliran).toBeTypeOf('function');
});
