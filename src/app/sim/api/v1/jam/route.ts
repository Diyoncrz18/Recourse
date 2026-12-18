import { jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { jamToko } from '@/sim/repo-sim';

// 03-kontrak-api.md bagian B.3.
export async function GET(req: Request) {
  try {
    const toko = await tokoDariKunci(db, req);
    return jawabJson({ sekarang: (await jamToko(db, toko.id)).toISOString() });
  } catch (e) {
    return jawabGalat(e);
  }
}
