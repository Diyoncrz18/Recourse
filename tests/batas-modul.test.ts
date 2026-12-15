import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const SISI_SIM = ['src/sim', 'src/app/sim', 'src/app/(pasarsim)'];
const SISI_RECOURSE = ['src/inti', 'src/agen', 'src/layanan', 'src/app/api', 'src/app/(recourse)'];

const berkasDi = (dir: string): string[] => !existsSync(dir) ? [] : readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? berkasDi(p) : /\.tsx?$/.test(n) ? [p] : [];
});
const impor = (berkas: string) =>
  [...readFileSync(berkas, 'utf8').matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);

test('sisi PasarSim tidak mengimpor sisi Recourse', () => {
  for (const f of SISI_SIM.flatMap(berkasDi))
    for (const i of impor(f)) expect(i, f).not.toMatch(/^@\/(inti|agen|layanan|app\/api)(\/|$)/);
});

test('sisi Recourse tidak mengimpor PasarSim', () => {
  for (const f of SISI_RECOURSE.flatMap(berkasDi))
    for (const i of impor(f)) expect(i, f).not.toMatch(/^@\/(sim|app\/sim)(\/|$)/);
});

test('impor ke folder lain di src selalu lewat alias', () => {
  for (const f of berkasDi('src'))
    for (const i of impor(f)) expect(i, f).not.toMatch(/^\.\.\//);
});

test('folder inti tidak menyentuh basis data', () => {
  for (const f of berkasDi('src/inti'))
    for (const i of impor(f)) expect(i, f).not.toMatch(/^@\/db\/(klien|skema)$|^pg$|^drizzle-orm/);
});
