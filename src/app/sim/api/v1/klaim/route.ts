import { bacaBadan } from '@/bersama/badan';
import { jawabGalat, jawabJson } from '@/bersama/galat';
import { SkemaBadanKlaim } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { buatKlaim } from '@/sim/repo-sim';

export async function POST(req: Request) {
  try {
    const toko = await tokoDariKunci(db, req);
    const badan = await bacaBadan(req, SkemaBadanKlaim);
    const { klaim, baru } = await buatKlaim(db, toko.id, badan);
    return jawabJson(klaim, baru ? 201 : 200);
  } catch (e) {
    return jawabGalat(e);
  }
}
