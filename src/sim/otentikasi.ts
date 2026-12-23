// 03-kontrak-api.md bagian B.1, B.4, dan C.1.
import { createHash, timingSafeEqual } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { GalatApi } from '@/bersama/galat';
import { simToko } from '@/db/skema';
import type { Db } from '@/db/tipe';

// Kunci API hanya disimpan sebagai SHA-256, jadi kunci yang bocor dari basis data tidak bisa dipakai.
export const hashKunci = (kunci: string) => createHash('sha256').update(kunci).digest('hex');

export async function tokoDariKunci(db: Db, req: Request): Promise<{ id: string; url_webhook: string }> {
  const kunci = req.headers.get('Authorization')?.match(/^Bearer (ps_[0-9a-f]{48})$/)?.[1];
  const [toko] = kunci
    ? await db.select({ id: simToko.id, url_webhook: simToko.url_webhook }).from(simToko)
      .where(eq(simToko.kunci_api_hash, hashKunci(kunci)))
    : [];
  if (!toko) throw new GalatApi(401, 'KUNCI_SALAH', 'Kunci API tidak dikenal. Periksa header Authorization.');
  return toko;
}

export const KUKI_PANEL = 'pasarsim_panel';

export async function tokoDariToken(db: Db, token: string): Promise<{ id: string; url_webhook: string } | null> {
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  try {
    const [toko] = await db.select({ id: simToko.id, url_webhook: simToko.url_webhook }).from(simToko)
      .where(eq(simToko.token_panel, token));
    return toko ?? null;
  } catch {
    // Drizzle menyertakan parameter kueri, termasuk token panel, di pesan galat.
    throw new Error('Gagal membaca toko dari token panel.');
  }
}

export async function tokoDariPanel(db: Db): Promise<{ id: string; url_webhook: string }> {
  const toko = await tokoDariToken(db, (await cookies()).get(KUKI_PANEL)?.value ?? '');
  if (!toko) throw new GalatApi(401, 'PANEL_BELUM_MASUK', 'Panel belum terbuka. Buka lagi dari dasbor Recourse.');
  return toko;
}

export function wajibAdmin(req: Request): void {
  const kunci = process.env.PASARSIM_ADMIN_KEY;
  const dikirim = req.headers.get('X-PasarSim-Admin');
  // Kedua sisi di-hash dulu supaya panjangnya sama, syarat timingSafeEqual.
  const cocok = !!kunci && !!dikirim
    && timingSafeEqual(createHash('sha256').update(dikirim).digest(), createHash('sha256').update(kunci).digest());
  if (!cocok) throw new GalatApi(401, 'KUNCI_ADMIN_SALAH', 'Kunci admin PasarSim salah.');
}
