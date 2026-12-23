import { rupiah } from '@/bersama/format';
import type { Papan } from '@/layanan/papan';

const ANGKA: { kunci: keyof Papan['uang']; nama: string; arti: string }[] = [
  { kunci: 'ditemukan', nama: 'Ditemukan', arti: 'Ganti rugi dari semua paket hilang' },
  { kunci: 'diajukan', nama: 'Diajukan', arti: 'Klaimnya sudah dikirim' },
  { kunci: 'kembali', nama: 'Kembali', arti: 'Sudah masuk ke pencairan Anda' },
  { kunci: 'hangus', nama: 'Hangus', arti: 'Tenggat lewat sebelum diajukan' },
];

export function PapanUang({ uang }: { uang: Papan['uang'] }) {
  // Hijau berarti uang benar-benar sudah kembali, jadi Rp0 tidak diwarnai.
  const warna = { kembali: uang.kembali > 0 ? 'text-berhasil-teks' : '', hangus: 'text-muted-foreground', ditemukan: '', diajukan: '' };
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
      {ANGKA.map(({ kunci, nama, arti }) => (
        <div key={kunci} className="flex flex-col gap-0.5">
          <dt className="font-medium">{nama}</dt>
          <dd className={`text-[1.4375rem] leading-tight font-semibold tracking-tight tabular-nums sm:text-3xl ${warna[kunci]}`}>
            {rupiah(uang[kunci])}
          </dd>
          <dd className="text-sm text-muted-foreground">{arti}</dd>
        </div>
      ))}
    </dl>
  );
}
