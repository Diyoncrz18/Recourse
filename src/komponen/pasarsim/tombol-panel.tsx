'use client';

import { Check, Contrast, X } from 'lucide-react';
import { useState } from 'react';
import { rupiah } from '@/bersama/format';
import { Button } from '@/komponen/ui/button';
import type { IsiPanel } from '@/sim/repo-sim';

type Klaim = IsiPanel['klaim'][number];
export type Jalankan = (aksi: { jalur: string; badan?: unknown; kabar: (r: Response) => string | Promise<string>; tuju?: string }) => void;
type Aksi = { sibuk: boolean; jalankan: Jalankan };

const KELIPATAN = 5_000;
const ALASAN_TOLAK = ['Foto buram', 'Bukti kurang', 'Sudah sampai'];
const GAYA = 'grow basis-0 px-3.5 text-[1.0625rem] font-semibold has-[>svg]:px-3.5 lg:text-lg';

// Kelipatan terbesar di bawah nilai yang diminta. Hasil 0 berarti klaimnya terlalu kecil untuk dibayar sebagian.
export const nilaiSebagianTerbesar = (diminta: number) => Math.floor((diminta - 1) / KELIPATAN) * KELIPATAN;

export function HilangkanPaket({ nomor, sibuk, jalankan }: Aksi & { nomor: string }) {
  const badan = { jenis: 'hilangkan_paket', nomor_pesanan: nomor };
  return (
    <Button
      size="lg" disabled={sibuk} className="w-full font-semibold"
      onClick={() => jalankan({ jalur: '/sim/panel/kejadian', badan, kabar: () => `${nomor} hilang`, tuju: nomor })}
    >
      Hilangkan paket
    </Button>
  );
}

export function PutusanKlaim({ klaim, sibuk, jalankan }: Aksi & { klaim: Klaim }) {
  const banding = klaim.status_banding === 'menunggu';
  const terbesar = banding ? 0 : nilaiSebagianTerbesar(klaim.nilai_diminta);
  const [nilai, aturNilai] = useState(Math.ceil(terbesar / 2 / KELIPATAN) * KELIPATAN);
  // Sesudah "Batal" jenisnya tetap diingat, supaya fokus papan ketik kembali ke tombol yang membukanya.
  const [form, aturForm] = useState<{ jenis?: 'sebagian' | 'tolak'; buka: boolean }>({ buka: false });
  const batal = () => aturForm({ ...form, buka: false });

  function putuskan(badan: { hasil: string; nilai?: number; alasan?: string }, hasil: string) {
    const kabar = `${banding ? 'Banding' : 'Klaim'} ${klaim.nomor_pesanan.join(', ')} ${hasil}`;
    jalankan({ jalur: `/sim/panel/klaim/${klaim.id}/keputusan`, badan, kabar: () => kabar });
  }

  if (form.buka && form.jenis === 'sebagian') {
    return (
      <>
        <label htmlFor="nilai-sebagian" className="flex items-baseline justify-between gap-3 font-semibold">
          Bayar<span className="text-3xl tracking-[-0.03em] tabular-nums">{rupiah(nilai)}</span>
        </label>
        <input
          id="nilai-sebagian" type="range" autoFocus min={KELIPATAN} max={terbesar} step={KELIPATAN} value={nilai}
          aria-valuetext={rupiah(nilai)} onChange={(e) => aturNilai(Number(e.target.value))}
          className="mt-1 mb-2.5 block h-11 w-full accent-pasarsim-jalur"
        />
        <div className="flex gap-2.5">
          <Button
            size="lg" disabled={sibuk} className={GAYA}
            onClick={() => putuskan({ hasil: 'sebagian', nilai }, `ditawar ${rupiah(nilai)}`)}
          >
            Tawarkan
          </Button>
          <Button size="lg" variant="outline" disabled={sibuk} className="px-6 font-semibold" onClick={batal}>Batal</Button>
        </div>
      </>
    );
  }

  if (form.buka) {
    return (
      <div role="group" aria-labelledby="judul-alasan">
        <p id="judul-alasan" className="mb-2.5 font-semibold">Kenapa ditolak?</p>
        <div className="flex flex-wrap gap-2.5">
          {ALASAN_TOLAK.map((alasan, i) => (
            <Button
              key={alasan} size="lg" variant="outline" disabled={sibuk} autoFocus={i === 0}
              className="grow px-4.5 text-[1.0625rem] font-semibold" onClick={() => putuskan({ hasil: 'tolak', alasan }, 'ditolak')}
            >
              {alasan}
            </Button>
          ))}
          <Button
            size="lg" variant="link" disabled={sibuk} onClick={batal}
            className="px-3.5 text-[1.0625rem] font-semibold underline underline-offset-[5px]"
          >
            Batal
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2.5">
      <Button
        size="lg" disabled={sibuk} className={`${GAYA} max-lg:basis-full`}
        onClick={() => putuskan({ hasil: 'setujui' }, `dibayar ${rupiah(klaim.nilai_diminta)}`)}
      >
        <Check aria-hidden className="size-5.5" strokeWidth={2.8} />Setujui
      </Button>
      {terbesar > 0 && (
        <Button
          size="lg" variant="outline" disabled={sibuk} autoFocus={form.jenis === 'sebagian'} className={GAYA}
          onClick={() => aturForm({ jenis: 'sebagian', buka: true })}
        >
          <Contrast aria-hidden className="size-5.5" />Sebagian
        </Button>
      )}
      <Button
        size="lg" variant="outline" disabled={sibuk} autoFocus={form.jenis === 'tolak'} className={GAYA}
        onClick={() => aturForm({ jenis: 'tolak', buka: true })}
      >
        <X aria-hidden className="size-5.5" />Tolak
      </Button>
    </div>
  );
}
