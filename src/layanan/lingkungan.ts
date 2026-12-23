import { buatKlienModel } from '@/agen/model';
import type { KlienModel } from '@/agen/model';
import { db } from '@/db/klien';
import type { BarisToko, Db } from '@/db/tipe';
import { buatKlienPasar } from '@/layanan/pasar-klien';
import type { KlienPasar } from '@/layanan/pasar-klien';

// Baca konfigurasi saat dipakai agar build dan uji tidak memerlukan rahasia produksi.
export function alamatAplikasi() {
  const alamat = process.env.APP_URL;
  if (!alamat) throw new Error('APP_URL belum diisi.');
  return alamat.replace(/\/+$/, '');
}

export function alamatPasar() {
  const alamat = process.env.PASARSIM_URL;
  if (!alamat || alamat.startsWith('/')) return alamatAplikasi() + (alamat || '/sim/api/v1');
  return alamat;
}

export const kunciAdminPasar = () => process.env.PASARSIM_ADMIN_KEY;
// Yang kosong ditolak di src/bersama/tanda-tangan.ts.
export const rahasiaWebhook = () => process.env.WEBHOOK_SECRET ?? '';
export const produksi = () => process.env.NODE_ENV === 'production';

// Cadangan sampai hasil uji model (#15) mengisi variabelnya. Papan tetap bisa dibuka tanpa Gemini.
export const modelUtama = () => process.env.GEMINI_MODEL_UTAMA || 'gemini-4-hydrogen';

function kunciGemini() {
  const kunci = process.env.GEMINI_API_KEY;
  if (!kunci) throw new Error('GEMINI_API_KEY belum diisi.');
  return kunci;
}

export type Lingkungan = { db: Db; pasar: KlienPasar; model: KlienModel; sekarang: () => Date };

export function buatLingkungan(toko: Pick<BarisToko, 'sim_kunci_api'>): Lingkungan {
  return {
    db,
    pasar: buatKlienPasar(alamatPasar(), toko.sim_kunci_api),
    // Dibuat saat dipakai, supaya sinkronisasi dan papan tidak membutuhkan kunci Gemini.
    get model() { return buatKlienModel(kunciGemini()); },
    sekarang: () => new Date(),
  };
}
