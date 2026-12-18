// 02-model-data.md bagian 6.2 dan 6.3: isi awal setiap toko simulasi. Hasilnya selalu sama supaya demo bisa diulang.
import { KATALOG, ONGKIR_DASAR, hitungOngkir, pelacakanPesanan, pencairanPesanan, tambahJam } from '@/sim/pesanan';
import { terapkanSkenario } from '@/sim/skenario';

export const T0_BAWAAN = new Date('2026-12-01T09:00:00+07:00');
export const BENIH_BAWAAN = 20261209;
const JUMLAH_PESANAN = 150;

export type PesananBenih = {
  nomor: string; dibuat_pada: Date; nama_produk: string; harga_barang: number; ongkir: number;
  jasa_kirim: string; berasuransi: boolean; resi: string; status: 'dikirim' | 'terkirim' | 'hilang';
  dikirim_pada: Date; estimasi_tiba: Date; macet: boolean; berat_produk_gram: number; berat_ditagih_gram: number;
};

export type DataBenih = {
  pesanan: PesananBenih[];
  pelacakan: { nomor_pesanan: string; waktu: Date; kode: string; lokasi: string; keterangan: string }[];
  pencairan: { nomor_pesanan: string; jenis: string; jumlah: number; keterangan: string; dicatat_pada: Date }[];
  retur: {
    nomor_pesanan: string; alasan: string; foto: string[]; status: string;
    dibuat_pada: Date; tenggat: Date; ditanggapi_pada: Date | null;
  }[];
};

// Dipakai karena Math.random tidak bisa diberi benih, jadi isi tiap toko akan berbeda.
export function mulberry32(benih: number): () => number {
  let keadaan = benih;
  return () => {
    keadaan = (keadaan + 0x6d2b79f5) | 0;
    let z = Math.imul(keadaan ^ (keadaan >>> 15), keadaan | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 2 ** 32;
  };
}

const pilih = <T>(acak: () => number, daftar: T[]): T => daftar[Math.floor(acak() * daftar.length)];

export function pesananAcak(acak: () => number, nomor: string, dibuatPada: Date, sekarang: Date): PesananBenih {
  // Urutan pemanggilan acak() menentukan isi toko. Menambah atau menukarnya mengubah semua pesanan acak.
  const produk = pilih(acak, KATALOG);
  const jasaKirim = pilih(acak, Object.keys(ONGKIR_DASAR));
  const estimasiTiba = tambahJam(dibuatPada, 72);
  return {
    ...produk,
    nomor,
    dibuat_pada: dibuatPada,
    ongkir: hitungOngkir(jasaKirim, produk.berat_produk_gram),
    jasa_kirim: jasaKirim,
    berasuransi: acak() < 0.1,
    resi: `SIM-${nomor}`,
    status: estimasiTiba <= sekarang ? 'terkirim' : 'dikirim',
    dikirim_pada: tambahJam(dibuatPada, 4),
    estimasi_tiba: estimasiTiba,
    macet: false,
    berat_ditagih_gram: produk.berat_produk_gram,
  };
}

export function bangunDataBenih(t0: Date = T0_BAWAAN, benih: number = BENIH_BAWAAN): DataBenih {
  const acak = mulberry32(benih);
  const pesanan = Array.from({ length: JUMLAH_PESANAN }, (_, k) =>
    pesananAcak(acak, `A${1001 + k}`, tambahJam(t0, -1080 + 7 * k), t0));
  return terapkanSkenario({
    pesanan,
    pelacakan: pesanan.flatMap((p) => pelacakanPesanan(p, t0)),
    pencairan: pesanan.flatMap((p) => pencairanPesanan(p)),
    retur: [],
  }, t0);
}
