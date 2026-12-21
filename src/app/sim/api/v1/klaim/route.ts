import { GalatApi, jawabGalat, jawabJson } from '@/bersama/galat';
import { SkemaBadanKlaim } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { buatKlaim } from '@/sim/repo-sim';

export async function POST(req: Request) {
  try {
    const toko = await tokoDariKunci(db, req);
    const badan = SkemaBadanKlaim.safeParse(await req.json().catch(() => undefined));
    if (!badan.success) throw new GalatApi(422, 'BADAN_TIDAK_SAH', 'Badan permintaan tidak sah.');
    const { klaim, baru } = await buatKlaim(db, toko.id, badan.data);
    return jawabJson(klaim, baru ? 201 : 200);
  } catch (e) {
    return jawabGalat(e);
  }
}
