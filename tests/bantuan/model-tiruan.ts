import { GalatModel } from '@/agen/model';
import type { KlienModel } from '@/agen/model';

// Giliran ke-n dijawab butir ke-n: larik menjadi pemanggilan alat, Error dilempar.
export type Naskah = ({ nama: string; argumen: unknown }[] | Error)[];
export type ModelTiruan = KlienModel & { permintaan: Parameters<KlienModel['giliran']>[0][] };

export function modelTiruan(naskah: Naskah = []): ModelTiruan {
  const permintaan: ModelTiruan['permintaan'] = [];
  return {
    permintaan,
    async giliran(p) {
      const ke = permintaan.push(p);
      const butir = naskah[ke - 1] ?? new GalatModel(503, 'Naskah model tiruan habis.');
      if (butir instanceof Error) throw butir;
      const panggilan = butir.map((b, i) => ({ id: `tiruan-${ke}-${i}`, ...b }));
      return {
        isi: {
          role: 'model',
          parts: panggilan.map((b) => ({
            functionCall: { id: b.id, name: b.nama, args: b.argumen as Record<string, unknown> },
          })),
        },
        panggilan,
        meta: { model: p.model },
      };
    },
    async terstruktur() {
      throw new GalatModel(503, 'Naskah model tiruan habis.');
    },
  };
}
