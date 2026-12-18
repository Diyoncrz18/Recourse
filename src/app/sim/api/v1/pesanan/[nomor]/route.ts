import { GalatApi, jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { ambilPesanan } from '@/sim/repo-sim';

// 03-kontrak-api.md bagian B.3. Pesanan toko lain juga dijawab 404.
export async function GET(req: Request, ctx: { params: Promise<{ nomor: string }> }) {
  try {
    const toko = await tokoDariKunci(db, req);
    const pesanan = await ambilPesanan(db, toko.id, (await ctx.params).nomor);
    if (!pesanan) throw new GalatApi(404, 'PESANAN_TIDAK_DITEMUKAN', 'Pesanan tidak ditemukan di toko ini.');
    return jawabJson(pesanan);
  } catch (e) {
    return jawabGalat(e);
  }
}
