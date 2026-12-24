import { buatKlienModel } from '@/agen/model';
import type { KlienModel } from '@/agen/model';
import { db } from '@/db/klien';
import type { BarisToko, Db } from '@/db/tipe';
import { buatKlienPasar } from '@/layanan/pasar-klien';
import type { KlienPasar } from '@/layanan/pasar-klien';

// Baca konfigurasi saat dipakai agar build dan uji tidak memerlukan rahasia produksi.
function wajibDiisi(nama: string) {
  const nilai = process.env[nama];
  if (!nilai) throw new Error(`${nama} belum diisi.`);
  return nilai;
}

export function alamatAplikasi() {
  return wajibDiisi('APP_URL').replace(/\/+$/, '');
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

// Penanda di kolom run.model selama LLM_MODEL kosong. Papan tetap bisa dibuka tanpa model.
export const modelUtama = () => process.env.LLM_MODEL?.trim() || 'belum-diisi';

export type Lingkungan = { db: Db; pasar: KlienPasar; model: KlienModel; sekarang: () => Date };

export function buatLingkungan(toko: Pick<BarisToko, 'sim_kunci_api'>): Lingkungan {
  return {
    db,
    pasar: buatKlienPasar(alamatPasar(), toko.sim_kunci_api),
    // Dibuat saat dipakai, supaya sinkronisasi dan papan tidak membutuhkan kunci model.
    get model() { return buatKlienModel({ url: wajibDiisi('LLM_URL'), kunci: wajibDiisi('LLM_API_KEY') }); },
    sekarang: () => new Date(),
  };
}
