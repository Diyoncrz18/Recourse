import { jawabGalat } from '@/bersama/galat';
import { db } from '@/db/klien';
import { wajibAdmin } from '@/sim/otentikasi';
import { hapusToko } from '@/sim/repo-sim';

// 03-kontrak-api.md bagian B.4.
export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    wajibAdmin(req);
    await hapusToko(db, (await ctx.params).id);
    return new Response(null, { status: 204 });
  } catch (e) {
    return jawabGalat(e);
  }
}
