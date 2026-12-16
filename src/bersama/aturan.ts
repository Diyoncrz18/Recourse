// 02-model-data.md bagian 3.2 dan 6.1. Dipakai Recourse dan PasarSim, jadi hitungannya selalu sama di kedua sisi.
import { TARIF_LOGISTIK } from '@/bersama/aturan-benih';
import type { JenisBukti, JenisKasus, LabelSumber } from '@/bersama/nilai';

export const JAM_MS = 3_600_000;
export const HARI_MS = 86_400_000;

export type AturanKlaim = {
  jasa_kirim: string;
  jenis: JenisKasus;
  tenggat_hari: number;
  tenggat_hari_berasuransi: number | null;
  ambang_macet_hari: number | null;
  pengali_ongkir: number | null;
  plafon_tanpa_asuransi: number | null;
  plafon_dengan_asuransi: number | null;
  toleransi_berat_gram: number | null;
  bukti_wajib: JenisBukti[];
  bukti_pilihan: JenisBukti[];
  sumber: string;
  url_sumber: string | null;
  label_sumber: LabelSumber;
  dicek_pada: string | null;
};

// Baris jasa kirim yang persis selalu menang atas baris '*', apa pun urutan daftarnya.
export function cariAturan(daftar: AturanKlaim[], jasaKirim: string, jenis: JenisKasus): AturanKlaim | null {
  const cari = (kode: string) => daftar.find((a) => a.jasa_kirim === kode && a.jenis === jenis);
  return cari(jasaKirim) ?? cari('*') ?? null;
}

// Satu hari sama dengan 24 jam tepat (05-aturan-penulisan-kode.md bagian 6).
export function tenggatKlaim(a: AturanKlaim, waktuAcuan: Date, berasuransi: boolean): Date {
  const hari = (berasuransi ? a.tenggat_hari_berasuransi : null) ?? a.tenggat_hari;
  return new Date(waktuAcuan.getTime() + hari * HARI_MS);
}

export function biayaLogistik(beratGram: number): number {
  const tarif = TARIF_LOGISTIK.find((t) => beratGram <= t.sampai_gram);
  if (!tarif) throw new Error(`Tidak ada tarif logistik untuk berat ${beratGram} gram`);
  return tarif.biaya;
}
