import { bacaArgumen } from '@/bersama/pesan-model';
import type { Pesan, PesanAsisten } from '@/bersama/pesan-model';
import type { BarisLangkah } from '@/db/tipe';

export type LangkahRingkas = Pick<BarisLangkah,
  'nomor' | 'jenis' | 'giliran' | 'isi' | 'indeks_panggilan' | 'id_panggilan' | 'nama_alat' | 'hasil' | 'status_hasil' | 'meta'>;
export type PanggilanAlat = { giliran: number; indeks: number; id: string; nama: string; argumen: unknown };

const urut = (langkah: LangkahRingkas[]) => [...langkah].sort((a, b) => a.nomor - b.nomor);

const jawabanGiliran = (langkah: LangkahRingkas[], giliran: number) => langkah
  .filter((l) => l.jenis === 'hasil_alat' && l.giliran === giliran)
  .sort((a, b) => (a.indeks_panggilan ?? 0) - (b.indeks_panggilan ?? 0));

const pemanggilan = (model: LangkahRingkas) => (model.isi as PesanAsisten).tool_calls ?? [];

// 04-spesifikasi-agen.md bagian 2
export function panggilanTertunda(langkah: LangkahRingkas[]): PanggilanAlat[] {
  const model = urut(langkah).findLast((l) => l.jenis === 'model');
  if (!model) return [];
  const terjawab = new Set(jawabanGiliran(langkah, model.giliran).map((l) => l.indeks_panggilan));
  return pemanggilan(model)
    .map(({ id, function: f }, indeks) => ({ giliran: model.giliran, indeks, id, nama: f.name, argumen: bacaArgumen(f.arguments) }))
    .filter((p) => !terjawab.has(p.indeks));
}

// 04-spesifikasi-agen.md bagian 2
export function bangunRiwayat(langkah: LangkahRingkas[]): Pesan[] {
  if (panggilanTertunda(langkah).length > 0) {
    throw new Error('Riwayat dibangun saat masih ada pemanggilan alat yang belum dijawab.');
  }
  const riwayat: Pesan[] = [];
  for (const l of urut(langkah)) {
    if (l.jenis === 'pengantar') riwayat.push(l.isi as Pesan);
    if (l.jenis !== 'model') continue;
    riwayat.push(l.isi as PesanAsisten);
    // Id dibaca dari pesan asistennya, supaya pasangan pemanggilan dan jawaban selalu cocok.
    const panggilan = pemanggilan(l);
    for (const j of jawabanGiliran(langkah, l.giliran)) {
      riwayat.push({ role: 'tool', tool_call_id: panggilan[j.indeks_panggilan ?? 0].id, content: JSON.stringify(j.hasil ?? {}) });
    }
  }
  return riwayat;
}

// 04-spesifikasi-agen.md bagian 2
export function pertanyaanTerbuka(langkah: LangkahRingkas[]): string | null {
  let pertanyaan: string | null = null;
  for (const l of urut(langkah)) {
    if (l.jenis !== 'hasil_alat') continue;
    if (l.status_hasil === 'pertanyaan_pemilik') {
      const p = l.hasil?.pertanyaan;
      pertanyaan = typeof p === 'string' ? p : '';
    } else if (l.nama_alat === 'jawab_pemilik' && l.status_hasil === 'ok') {
      pertanyaan = null;
    }
  }
  return pertanyaan;
}

// 04-spesifikasi-agen.md bagian 2
export function alatDitolakPemilik(langkah: LangkahRingkas[]): string[] {
  const nama = langkah.flatMap((l) =>
    l.jenis === 'hasil_alat' && l.status_hasil === 'ditolak_pemilik' && l.nama_alat ? [l.nama_alat] : []);
  return [...new Set(nama)];
}
