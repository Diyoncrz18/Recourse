// 03-kontrak-api.md bagian C.3. Urutan pemeriksaan menentukan alasan penolakan.
import { cariAturan, gantiRugiPaketHilang, tenggatKlaim } from '@/bersama/aturan';
import type { AturanKlaim } from '@/bersama/aturan';
import type { BadanKlaim } from '@/bersama/tipe-pasar';
import type { PesananBenih } from '@/sim/benih';

type Permintaan = Pick<BadanKlaim, 'jenis' | 'nomor_pesanan' | 'nilai_diminta'> & {
  bukti: { jenis: string }[];
  diajukan_pada: Date;
};
type PesananKlaim = Pick<PesananBenih, 'nomor' | 'harga_barang' | 'ongkir' | 'jasa_kirim' | 'berasuransi'
  | 'macet' | 'dikirim_pada'> & { status: string };
type Pencairan = { nomor_pesanan: string | null; jenis: string };
export type PutusanKlaim =
  | { status: 'disetujui'; nilai_disetujui: number; alasan: null }
  | { status: 'ditolak'; nilai_disetujui: null; alasan: string };

const tolak = (alasan: string): PutusanKlaim => ({ status: 'ditolak', nilai_disetujui: null, alasan });

export function aturanPesanan(p: PesananKlaim, aturan: AturanKlaim[]): AturanKlaim {
  const a = cariAturan(aturan, p.jasa_kirim, 'paket_hilang');
  if (!a) throw new Error('Aturan paket hilang tidak ditemukan untuk ' + p.jasa_kirim);
  return a;
}

export function putuskanKlaim(
  k: Permintaan, pesanan: PesananKlaim[], pencairan: Pencairan[], aturan: AturanKlaim[],
): PutusanKlaim {
  const paket = k.nomor_pesanan.map((nomor) => {
    const p = pesanan.find((p) => p.nomor === nomor);
    if (!p) throw new Error('Pesanan klaim tidak ditemukan: ' + nomor);
    return p;
  });
  if (pencairan.some((b) => b.jenis === 'ganti_rugi' && b.nomor_pesanan && k.nomor_pesanan.includes(b.nomor_pesanan))) {
    return tolak('Pesanan ini sudah menerima ganti rugi.');
  }
  if (paket.some((p) => p.status === 'terkirim')) return tolak('Paket tercatat sudah terkirim.');
  if (paket.some((p) => p.status === 'dikirim' && !p.macet)) return tolak('Paket masih dalam pengiriman.');

  const rincian = paket.map((p) => ({ p, a: aturanPesanan(p, aturan) }));
  const wajib = new Set(rincian.flatMap(({ a }) => a.bukti_wajib));
  const kurang = [...wajib].filter((jenis) => !k.bukti.some((b) => b.jenis === jenis));
  if (kurang.length) return tolak('Bukti wajib tidak lengkap: ' + kurang.join(', '));
  if (rincian.some(({ p, a }) => k.diajukan_pada > tenggatKlaim(a, p.dikirim_pada, p.berasuransi))) {
    return tolak('Klaim diajukan setelah tenggat.');
  }
  const batas = rincian.reduce((total, { p, a }) => total + gantiRugiPaketHilang(a, p).nilai, 0);
  return { status: 'disetujui', nilai_disetujui: Math.min(k.nilai_diminta, batas), alasan: null };
}
