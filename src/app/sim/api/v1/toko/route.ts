import { GalatApi, jawabGalat, jawabJson } from '@/bersama/galat';
import { SkemaBadanToko } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import { wajibAdmin } from '@/sim/otentikasi';
import { buatToko } from '@/sim/repo-sim';

// 03-kontrak-api.md bagian B.4. kunci_api hanya dikirim di jawaban ini.
export async function POST(req: Request) {
  try {
    wajibAdmin(req);
    const badan = SkemaBadanToko.safeParse(await req.json().catch(() => undefined));
    if (!badan.success) throw new GalatApi(422, 'BADAN_TIDAK_SAH', 'Badan permintaan tidak sah.');
    const appUrl = process.env.APP_URL;
    if (!appUrl) throw new Error('APP_URL belum diisi');
    return jawabJson(await buatToko(db, badan.data, appUrl), 201);
  } catch (e) {
    return jawabGalat(e);
  }
}
