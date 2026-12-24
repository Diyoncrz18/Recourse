import { JAM_MS } from '@/bersama/aturan';
import { rupiah } from '@/bersama/format';
import type { BarisKasus } from '@/db/tipe';
import { sisaJam } from '@/inti/kalkulator';

const isoWib = (w: Date) => new Date(w.getTime() + 7 * JAM_MS).toISOString().slice(0, 19) + '+07:00';

// 04-spesifikasi-agen.md bagian 11. Skema JSON ditempel sesudah kalimat ini.
export const PERINTAH_JSON = 'Jawab hanya dengan satu objek JSON yang sesuai skema berikut, tanpa teks lain.';

// 04-spesifikasi-agen.md bagian 9.2. Semua angka berasal dari kode, bukan dari model.
export function bangunPengantar(k: BarisKasus, namaToko: string, waktuSim: Date): string {
  return [
    `KASUS ${k.jenis}, toko ${namaToko}.`,
    `Nomor pesanan: ${k.nomor_pesanan.join(', ')}. Jasa kirim: ${k.jasa_kirim}.`,
    `Status kasus: ${k.status}.`,
    k.nilai_klaim !== null && `Nilai klaim menurut sistem: ${rupiah(k.nilai_klaim)}.`,
    k.tenggat && `Tenggat pengajuan: ${isoWib(k.tenggat)}, sisa ${sisaJam(k.tenggat, waktuSim)} jam.`,
    'Kerjakan kasus ini sampai selesai dengan alat yang tersedia.',
  ].filter(Boolean).join('\n');
}
