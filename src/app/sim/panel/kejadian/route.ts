import * as z from 'zod';
import { bacaBadan } from '@/bersama/badan';
import { jawabGalat, jawabJson } from '@/bersama/galat';
import { SkemaBadanKlaim } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import { hilangkanPaket } from '@/sim/kejadian';
import { tokoDariPanel } from '@/sim/otentikasi';
import { kirimWebhook } from '@/sim/webhook-kirim';

// TODO(#39): tambahkan ajukan_retur. Sampai itu ada, jenisnya dijawab 422.
const SkemaBadanKejadian = z.strictObject({
  jenis: z.literal('hilangkan_paket'),
  nomor_pesanan: SkemaBadanKlaim.shape.nomor_pesanan.element,
});

// 03-kontrak-api.md bagian C.2.
export async function POST(req: Request) {
  try {
    const toko = await tokoDariPanel(db);
    const { nomor_pesanan } = await bacaBadan(req, SkemaBadanKejadian);
    const kejadian = await hilangkanPaket(db, toko.id, nomor_pesanan);
    await kirimWebhook(toko.url_webhook, kejadian, process.env.WEBHOOK_SECRET ?? '');
    return jawabJson({ ok: true });
  } catch (e) {
    return jawabGalat(e);
  }
}
