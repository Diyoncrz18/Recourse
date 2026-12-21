import { GalatApi, jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { batalkanKlaim } from '@/sim/repo-sim';

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const toko = await tokoDariKunci(db, req);
    if (await req.text()) throw new GalatApi(422, 'BADAN_TIDAK_SAH', 'Kirim permintaan tanpa badan.');
    const { id } = await ctx.params;
    return jawabJson(await batalkanKlaim(db, toko.id, id));
  } catch (e) {
    return jawabGalat(e);
  }
}
