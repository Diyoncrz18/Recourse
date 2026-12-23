import { pastikanTanpaBadan } from '@/bersama/badan';
import { jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { batalkanKlaim } from '@/sim/repo-sim';

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const toko = await tokoDariKunci(db, req);
    await pastikanTanpaBadan(req);
    const { id } = await ctx.params;
    return jawabJson(await batalkanKlaim(db, toko.id, id));
  } catch (e) {
    return jawabGalat(e);
  }
}
