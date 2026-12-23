import { bacaBadan } from '@/bersama/badan';
import { jawabGalat, jawabJson } from '@/bersama/galat';
import { SkemaBadanBanding } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { ajukanBanding } from '@/sim/repo-sim';

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const toko = await tokoDariKunci(db, req);
    const badan = await bacaBadan(req, SkemaBadanBanding);
    const { id } = await ctx.params;
    return jawabJson(await ajukanBanding(db, toko.id, id, badan));
  } catch (e) {
    return jawabGalat(e);
  }
}
