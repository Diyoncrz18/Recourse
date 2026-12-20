import { jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import { wajibAdmin } from '@/sim/otentikasi';
import { resetToko } from '@/sim/repo-sim';

// 03-kontrak-api.md bagian B.4.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    wajibAdmin(req);
    const { id } = await ctx.params;
    await resetToko(db, id);
    return jawabJson({ sim_toko_id: id });
  } catch (e) {
    return jawabGalat(e);
  }
}
