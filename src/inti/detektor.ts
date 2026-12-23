import { HARI_MS, cariAturan, tenggatKlaim } from '@/bersama/aturan';
import type { AturanKlaim } from '@/bersama/aturan';
import type { BarisPencairan, Pesanan } from '@/bersama/tipe-pasar';
import type { BarisKasus } from '@/db/tipe';
import { hitungNilaiPaketHilang, sudahLewat } from '@/inti/kalkulator';

export type TemuanKasus = Pick<BarisKasus,
  'kunci_sumber' | 'jenis' | 'nomor_pesanan' | 'jasa_kirim' | 'nilai_klaim' | 'rincian_nilai' | 'waktu_acuan' | 'tenggat'
> & {
  status_awal: 'terbuka' | 'hangus' | 'lolos_otomatis';
  id_retur_sim?: string;
};

// 04-spesifikasi-agen.md bagian 12. Ambang macet dihitung dari estimasi tiba, tenggat dari waktu kirim.
export function deteksiPaketHilang(
  pesanan: Pesanan[], pencairan: BarisPencairan[], aturan: AturanKlaim[], sekarang: Date,
): TemuanKasus[] {
  const dibayar = new Set(pencairan.filter((b) => b.jenis === 'ganti_rugi').map((b) => b.nomor_pesanan));
  const temuan: TemuanKasus[] = [];
  for (const p of pesanan) {
    if (p.status === 'terkirim' || dibayar.has(p.nomor)) continue;
    const a = cariAturan(aturan, p.jasa_kirim, 'paket_hilang');
    if (!a) continue;
    if (p.status === 'dikirim') {
      if (a.ambang_macet_hari === null) continue;
      const ambang = Date.parse(p.estimasi_tiba) + a.ambang_macet_hari * HARI_MS;
      if (sekarang.getTime() < ambang) continue;
    }
    const rincian = hitungNilaiPaketHilang(a, p);
    if (rincian.nilai <= 0) continue;
    const waktuAcuan = new Date(p.dikirim_pada);
    const tenggat = tenggatKlaim(a, waktuAcuan, p.berasuransi);
    temuan.push({
      kunci_sumber: 'paket_hilang:' + p.nomor, jenis: 'paket_hilang', nomor_pesanan: [p.nomor],
      jasa_kirim: p.jasa_kirim, nilai_klaim: rincian.nilai, rincian_nilai: rincian,
      waktu_acuan: waktuAcuan, tenggat, status_awal: sudahLewat(tenggat, sekarang) ? 'hangus' : 'terbuka',
    });
  }
  return temuan;
}
