// 03-kontrak-api.md bagian C.2. Webhook baru dikirim pemanggil sesudah transaksinya berhasil.
import { and, eq } from 'drizzle-orm';
import { GalatApi } from '@/bersama/galat';
import type { KejadianWebhook } from '@/bersama/tipe-pasar';
import { simPelacakan, simPesanan } from '@/db/skema';
import type { Db } from '@/db/tipe';
import { ikutJamToko, kejadian } from '@/sim/klaim';
import { ISI_PELACAKAN } from '@/sim/pesanan';

export function hilangkanPaket(db: Db, simTokoId: string, nomorPesanan: string): Promise<KejadianWebhook> {
  return ikutJamToko(db, simTokoId, async (tx, sekarang) => {
    const [p] = await tx.update(simPesanan).set({ status: 'hilang' }).where(and(
      eq(simPesanan.sim_toko_id, simTokoId), eq(simPesanan.nomor, nomorPesanan), eq(simPesanan.status, 'dikirim'),
    )).returning({ id: simPesanan.id });
    if (!p) throw new GalatApi(409, 'KEJADIAN_TIDAK_BERLAKU', 'Hanya paket yang masih dikirim yang bisa dihilangkan.');
    await tx.insert(simPelacakan).values({ sim_pesanan_id: p.id, waktu: sekarang, kode: 'hilang', ...ISI_PELACAKAN.hilang });
    return kejadian({ toko: simTokoId, sekarang, jenis: 'pesanan.hilang', data: { nomor_pesanan: nomorPesanan } });
  });
}
