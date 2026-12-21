import { GalatApi, jawabGalat, jawabJson } from '@/bersama/galat';
import { SkemaBadanBanding } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { ajukanBanding } from '@/sim/repo-sim';

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const toko = await tokoDariKunci(db, req);
    const badan = SkemaBadanBanding.safeParse(await req.json().catch(() => undefined));
    if (!badan.success) throw new GalatApi(422, 'BADAN_TIDAK_SAH', 'Badan permintaan tidak sah.');
    const { id } = await ctx.params;
    return jawabJson(await ajukanBanding(db, toko.id, id, badan.data));
  } catch (e) {
    return jawabGalat(e);
  }
}
