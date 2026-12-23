import { randomUUID } from 'node:crypto';
import { vi } from 'vitest';
import { db } from '@/db/klien';
import type { BarisToko } from '@/db/tipe';
import { alamatPasar } from '@/layanan/lingkungan';
import type { Lingkungan } from '@/layanan/lingkungan';
import { buatKlienPasar } from '@/layanan/pasar-klien';
import { buatTokoDemo } from '@/layanan/sesi';
import { ambilLokal } from './ambil-lokal';
import { modelTiruan } from './model-tiruan';
import type { ModelTiruan, Naskah } from './model-tiruan';

// Berkas uji pemakainya wajib mengganti @/db/klien dengan PGlite lewat vi.mock.
export function lingkunganUji(
  toko: Pick<BarisToko, 'sim_kunci_api'>, naskah?: Naskah,
): Lingkungan & { model: ModelTiruan } {
  return {
    db, pasar: buatKlienPasar(alamatPasar(), toko.sim_kunci_api), model: modelTiruan(naskah), sekarang: () => new Date(),
  };
}

export function pasangPasarLokal() {
  vi.stubEnv('APP_URL', 'http://uji.local');
  vi.stubEnv('PASARSIM_URL', 'http://uji.local/sim/api/v1');
  vi.stubEnv('PASARSIM_ADMIN_KEY', randomUUID());
  vi.stubGlobal('fetch', ambilLokal);
}

export async function tokoDemoUji(naskah?: Naskah) {
  pasangPasarLokal();
  const toko = await buatTokoDemo(db, 'pengunjung');
  const l = lingkunganUji(toko, naskah);
  return { toko, l, model: l.model, simTokoId: toko.sim_toko_id };
}
