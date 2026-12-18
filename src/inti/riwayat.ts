import type { Content, Part } from '@google/genai';
import type { BarisLangkah } from '@/db/tipe';

export type LangkahRingkas = Pick<BarisLangkah,
  'nomor' | 'jenis' | 'giliran' | 'isi' | 'indeks_panggilan' | 'id_panggilan' | 'nama_alat' | 'hasil' | 'status_hasil' | 'meta'>;
export type PanggilanAlat = { giliran: number; indeks: number; id: string | null; nama: string; argumen: unknown };

const urut = (langkah: LangkahRingkas[]) => [...langkah].sort((a, b) => a.nomor - b.nomor);

const jawabanGiliran = (langkah: LangkahRingkas[], giliran: number) => langkah
  .filter((l) => l.jenis === 'hasil_alat' && l.giliran === giliran)
  .sort((a, b) => (a.indeks_panggilan ?? 0) - (b.indeks_panggilan ?? 0));

// 04-spesifikasi-agen.md bagian 2
export function panggilanTertunda(langkah: LangkahRingkas[]): PanggilanAlat[] {
  const model = urut(langkah).findLast((l) => l.jenis === 'model');
  if (!model) return [];
  const terjawab = new Set(jawabanGiliran(langkah, model.giliran).map((l) => l.indeks_panggilan));
  return ((model.isi as Content).parts ?? [])
    .flatMap((p) => (p.functionCall ? [p.functionCall] : []))
    .map((f, indeks) => ({ giliran: model.giliran, indeks, id: f.id ?? null, nama: f.name ?? '', argumen: f.args }))
    .filter((p) => !terjawab.has(p.indeks));
}

// 04-spesifikasi-agen.md bagian 11: model cadangan bisa menolak tanda tangan buatan model utama.
function gantiTandaTangan(isi: Content): Content {
  const salinan = structuredClone(isi);
  for (const p of salinan.parts ?? []) {
    if (p.functionCall && p.thoughtSignature) p.thoughtSignature = 'skip_thought_signature_validator';
  }
  return salinan;
}

const jawabanAlat = (l: LangkahRingkas): Part => ({
  functionResponse: {
    ...(l.id_panggilan === null ? {} : { id: l.id_panggilan }),
    name: l.nama_alat ?? undefined,
    response: l.hasil ?? undefined,
  },
});

// 04-spesifikasi-agen.md bagian 2
export function bangunRiwayat(langkah: LangkahRingkas[], opsi: { gantiTandaTangan?: boolean } = {}): Content[] {
  if (panggilanTertunda(langkah).length > 0) {
    throw new Error('Riwayat dibangun saat masih ada pemanggilan alat yang belum dijawab.');
  }
  const riwayat: Content[] = [];
  for (const l of urut(langkah)) {
    if (l.jenis === 'pengantar') riwayat.push(l.isi as Content);
    if (l.jenis !== 'model') continue;
    riwayat.push(opsi.gantiTandaTangan ? gantiTandaTangan(l.isi as Content) : (l.isi as Content));
    const jawaban = jawabanGiliran(langkah, l.giliran);
    if (jawaban.length > 0) riwayat.push({ role: 'user', parts: jawaban.map(jawabanAlat) });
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
