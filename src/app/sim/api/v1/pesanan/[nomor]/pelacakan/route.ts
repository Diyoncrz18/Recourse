import { GalatApi, jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { daftarPelacakan } from '@/sim/repo-sim';

// 03-kontrak-api.md bagian B.3. Urut waktu naik.
export async function GET(req: Request, ctx: { params: Promise<{ nomor: string }> }) {
  try {
    const toko = await tokoDariKunci(db, req);
    const data = await daftarPelacakan(db, toko.id, (await ctx.params).nomor);
    if (!data) throw new GalatApi(404, 'PESANAN_TIDAK_DITEMUKAN', 'Pesanan tidak ditemukan di toko ini.');
    return jawabJson({ data });
  } catch (e) {
    return jawabGalat(e);
  }
}
