import type { BadanKlaim } from '@/bersama/tipe-pasar';
import type { Db } from '@/db/tipe';
import { buatToko } from '@/sim/repo-sim';

export const tokoSim = (db: Db) => buatToko(db, {
  nama: 'Toko Uji', url_webhook: 'http://uji.local/hook',
}, 'http://uji.local');

export const badanKlaim: BadanKlaim = {
  kunci_idempotensi: 'k1:klaim', jenis: 'paket_hilang', nomor_pesanan: ['A1128'], nilai_diminta: 120_000,
  teks: 'Paket belum diterima dan pelacakan berhenti di gudang Bekasi.',
  bukti: [
    { jenis: 'resi', nama: 'resi.json' }, { jenis: 'detail_pesanan', nama: 'pesanan.json' },
    { jenis: 'foto_paket', nama: 'paket-1.jpg' },
  ],
};
