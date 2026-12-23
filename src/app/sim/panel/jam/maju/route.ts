import { pastikanTanpaBadan } from '@/bersama/badan';
import { jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import { majukanJam } from '@/sim/jam';
import { tokoDariPanel } from '@/sim/otentikasi';
import { jamToko } from '@/sim/repo-sim';
import { kirimSemua } from '@/sim/webhook-kirim';

// 03-kontrak-api.md bagian C.2.
export async function POST(req: Request) {
  try {
    const toko = await tokoDariPanel(db);
    await pastikanTanpaBadan(req);
    await kirimSemua(toko.url_webhook, await majukanJam(db, toko.id), process.env.WEBHOOK_SECRET ?? '');
    return jawabJson({ sekarang: await jamToko(db, toko.id) });
  } catch (e) {
    return jawabGalat(e);
  }
}
