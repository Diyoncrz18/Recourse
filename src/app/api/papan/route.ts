import { jawabGalat, jawabJson } from '@/bersama/galat';
import { buatLingkungan } from '@/layanan/lingkungan';
import { hitungPapan } from '@/layanan/papan';
import { galatUntukKlien } from '@/layanan/pasar-klien';
import { wajibToko } from '@/layanan/sesi';

export async function GET() {
  try {
    const toko = await wajibToko();
    return jawabJson(await hitungPapan(buatLingkungan(toko), toko));
  } catch (e) {
    return jawabGalat(galatUntukKlien(e));
  }
}
