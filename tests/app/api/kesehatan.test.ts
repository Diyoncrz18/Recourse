import { expect, test, vi } from 'vitest';
import { db } from '@/db/klien';
import { GET } from '@/app/api/kesehatan/route';

vi.mock('@/db/klien', async () => ({ db: await (await import('../../bantuan/db')).dbUji() }));

test('basis data menjawab, kesehatan 200 dengan db true', async () => {
  const r = await GET();
  expect(r.status).toBe(200);
  expect(await r.json()).toEqual({ ok: true, db: true });
});

test('basis data gagal, kesehatan 503 dengan db false', async () => {
  vi.spyOn(db, 'execute').mockRejectedValueOnce(new Error('koneksi ditolak'));
  vi.spyOn(console, 'error').mockImplementationOnce(() => {});
  const r = await GET();
  expect(r.status).toBe(503);
  expect(await r.json()).toEqual({ ok: false, db: false });
});
