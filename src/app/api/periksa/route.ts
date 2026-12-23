import { jawabGalat, jawabJson } from '@/bersama/galat';
import { TIPE_KABAR } from '@/bersama/kabar-periksa';
import type { KabarPeriksa } from '@/bersama/kabar-periksa';
import { buatLingkungan } from '@/layanan/lingkungan';
import { galatUntukKlien } from '@/layanan/pasar-klien';
import { wajibToko } from '@/layanan/sesi';
import { sinkronkanToko } from '@/layanan/sinkron';

function alirkan(kerjakan: (kabari: (k: KabarPeriksa) => void) => Promise<unknown>): Response {
  const penyandi = new TextEncoder();
  // Halaman yang ditutup di tengah jalan tidak boleh menggagalkan sinkronisasi yang sedang menulis.
  let didengar = true;
  const aliran = new ReadableStream({
    async start(c) {
      const kabari = (k: KabarPeriksa) => { if (didengar) c.enqueue(penyandi.encode(JSON.stringify(k) + '\n')); };
      try {
        await kerjakan(kabari);
      } catch (e) {
        kabari(await jawabGalat(galatUntukKlien(e)).json());
      }
      if (didengar) c.close();
    },
    cancel() { didengar = false; },
  });
  return new Response(aliran, { headers: { 'Content-Type': TIPE_KABAR, 'Cache-Control': 'no-store' } });
}

export async function POST(req: Request) {
  try {
    const toko = await wajibToko();
    const l = buatLingkungan(toko);
    if (req.headers.get('accept') === TIPE_KABAR) return alirkan((kabari) => sinkronkanToko(l, toko.id, kabari));
    return jawabJson(await sinkronkanToko(l, toko.id));
  } catch (e) {
    return jawabGalat(galatUntukKlien(e));
  }
}
