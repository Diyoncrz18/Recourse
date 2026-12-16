import { JAM_MS, gantiRugiPaketHilang, plafonPaketHilang } from '@/bersama/aturan';
import type { AturanKlaim, MasukanGantiRugi } from '@/bersama/aturan';
import type { RincianNilai } from '@/db/tipe';

// 02-model-data.md bagian 4: hasil rumus beserta semua angka yang dipakainya, supaya kartu bisa menjelaskan asal nilainya.
export function hitungNilaiPaketHilang(a: AturanKlaim, p: MasukanGantiRugi): RincianNilai {
  const pengali = p.berasuransi ? null : a.pengali_ongkir;
  return {
    ...gantiRugiPaketHilang(a, p),
    ongkir: p.ongkir,
    harga_barang: p.harga_barang,
    ...(pengali !== null && { pengali_ongkir: pengali }),
    plafon: plafonPaketHilang(a, p.berasuransi),
  };
}

// Dibulatkan ke bawah supaya sisa waktu tidak pernah dilebihkan. Negatif berarti tenggat sudah lewat.
export function sisaJam(tenggat: Date, sekarang: Date): number {
  return Math.floor((tenggat.getTime() - sekarang.getTime()) / JAM_MS);
}

// 05-aturan-penulisan-kode.md bagian 6: tepat di tenggat masih boleh. Kasus tanpa tenggat tidak pernah lewat.
export function sudahLewat(tenggat: Date | null, sekarang: Date): boolean {
  return tenggat !== null && sekarang.getTime() > tenggat.getTime();
}
