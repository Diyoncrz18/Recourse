import * as z from 'zod';
import { bacaBadan } from '@/bersama/badan';
import { jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import { tokoDariPanel } from '@/sim/otentikasi';
import { terapkanPutusan } from '@/sim/repo-sim';
import { kirimWebhook } from '@/sim/webhook-kirim';

// Syarat nilai dan alasan bergantung pada klaimnya, jadi diperiksa putusanPanel di src/sim/klaim.ts.
const SkemaBadanKeputusan = z.strictObject({
  hasil: z.enum(['setujui', 'sebagian', 'tolak']),
  nilai: z.number().optional(),
  alasan: z.string().optional(),
});

// 03-kontrak-api.md bagian C.2.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const toko = await tokoDariPanel(db);
    const badan = await bacaBadan(req, SkemaBadanKeputusan);
    const { id } = await ctx.params;
    const kejadian = await terapkanPutusan(db, toko.id, id, badan);
    await kirimWebhook(toko.url_webhook, kejadian, process.env.WEBHOOK_SECRET ?? '');
    return jawabJson({ ok: true });
  } catch (e) {
    return jawabGalat(e);
  }
}
