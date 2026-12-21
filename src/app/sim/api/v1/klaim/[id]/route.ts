import { jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { ambilKlaim, klaimTidakDitemukan } from '@/sim/repo-sim';

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const toko = await tokoDariKunci(db, req);
    const { id } = await ctx.params;
    const klaim = await ambilKlaim(db, toko.id, id);
    if (!klaim) throw klaimTidakDitemukan();
    return jawabJson(klaim);
  } catch (e) {
    return jawabGalat(e);
  }
}
