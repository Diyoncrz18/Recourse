// 03-kontrak-api.md bagian D: webhook hanya isyarat, keadaan selalu diambil ulang lewat API.
import { after } from 'next/server';
import { bacaBadan } from '@/bersama/badan';
import { GalatApi, jawabGalat, jawabJson } from '@/bersama/galat';
import { verifikasiTandaTangan } from '@/bersama/tanda-tangan';
import { SkemaKejadianWebhook } from '@/bersama/tipe-pasar';
import type { KejadianWebhook } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import type { BarisToko } from '@/db/tipe';
import { buatLingkungan, rahasiaWebhook } from '@/layanan/lingkungan';
import { GalatPasar } from '@/layanan/pasar-klien';
import { tokoDariSim } from '@/layanan/sesi';
import { sinkronkanToko } from '@/layanan/sinkron';

export const maxDuration = 300;

async function sinkronkanDariWebhook(toko: BarisToko, k: KejadianWebhook): Promise<void> {
  try {
    await sinkronkanToko(buatLingkungan(toko), toko.id);
  } catch (e) {
    // Pesan galat Drizzle memuat parameter kueri, jadi isinya tidak ikut dicatat.
    const sebab = e instanceof GalatPasar ? e.kode : 'galat basis data atau konfigurasi server';
    console.error(`Sinkronisasi dari webhook ${k.jenis} ${k.id} gagal: ${sebab}`);
  }
}

export async function POST(req: Request) {
  try {
    // Tanda tangan dihitung atas teks mentah. Salinannya dibaca di sini supaya bacaBadan tetap bisa membaca aslinya.
    const badan = await req.clone().text();
    if (!verifikasiTandaTangan(badan, req.headers.get('X-PasarSim-Tanda-Tangan'), rahasiaWebhook())) {
      throw new GalatApi(401, 'TANDA_TANGAN_SALAH', 'Tanda tangan webhook tidak cocok.');
    }
    const kejadian = await bacaBadan(req, SkemaKejadianWebhook);
    const toko = await tokoDariSim(db, kejadian.sim_toko_id);
    if (toko) after(() => sinkronkanDariWebhook(toko, kejadian));
    return jawabJson({ diterima: true });
  } catch (e) {
    return jawabGalat(e);
  }
}
