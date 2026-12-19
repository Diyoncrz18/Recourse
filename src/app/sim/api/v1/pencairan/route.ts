import { jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import { tokoDariKunci } from '@/sim/otentikasi';
import { daftarPencairan } from '@/sim/repo-sim';

// 03-kontrak-api.md bagian B.3. Parameter pilihan nomor_pesanan.
export async function GET(req: Request) {
  try {
    const toko = await tokoDariKunci(db, req);
    // Parameter kosong (?nomor_pesanan=) diperlakukan sama dengan tanpa parameter.
    const nomorPesanan = new URL(req.url).searchParams.get('nomor_pesanan') || undefined;
    return jawabJson({ data: await daftarPencairan(db, toko.id, nomorPesanan) });
  } catch (e) {
    return jawabGalat(e);
  }
}
