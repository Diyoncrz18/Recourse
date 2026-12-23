import { Clock } from 'lucide-react';
import { TombolAksi } from '@/komponen/recourse/tombol-aksi';

export default function Beranda() {
  return (
    <>
      <div className="wadah pt-8 pb-10 sm:pt-10 sm:pb-14">
        <h1 className="font-judul text-[clamp(2.75rem,14vw,8.5rem)] leading-[0.95] tracking-tight">
          Paketnya hilang.<br />Uangnya <em>jangan.</em>
        </h1>
      </div>
      <div className="flex-1 bg-keputusan">
        <div className="wadah grid items-start gap-x-18 gap-y-10 py-10 sm:py-13 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            <p className="max-w-[34em] text-lg leading-relaxed">
              Recourse menemukan paket yang hilang di ekspedisi, menghitung ganti rugi yang bisa Anda tagih, lalu mengejar
              klaimnya sampai dana kembali. Setiap klaim punya tenggat, dan Recourse memantaunya untuk Anda. Klaim hanya
              dikirim dengan izin Anda.
            </p>
            <div className="flex flex-col items-start gap-2.5">
              <TombolAksi jalur="/api/demo" tujuan="/dasbor" label="Coba demo" labelSibuk="Menyiapkan toko demo" ukuran="lg" />
              <p>Tanpa mendaftar. Toko demo Anda berlaku 24 jam.</p>
            </div>
          </div>
          <div className="flex flex-col gap-5">
            {/* Angka A1128 mengikuti data benih di src/sim/skenario.ts. */}
            <figure className="flex flex-col gap-3.5 rounded-[1.25rem] bg-background p-6 sm:p-7.5">
              <figcaption className="text-[0.9375rem] text-muted-foreground">Contoh dari toko demo</figcaption>
              <p className="font-judul text-4xl leading-[1.1] text-balance">
                Ajukan klaim Rp120.000 ke&nbsp;J&amp;T?
              </p>
              <p>Lampu gantung rotan, pesanan A1128. Pelacakan berhenti 4 hari di gudang Bekasi.</p>
              <p className="flex items-center gap-2 font-semibold">
                <Clock aria-hidden className="size-5 shrink-0" />Sisa 2 hari untuk memutuskan
              </p>
            </figure>
            <aside>
              <h2 className="mb-1 font-semibold">Pasar di demo ini simulasi</h2>
              <p className="text-[0.9375rem]">
                Toko, pesanan, dan uangnya buatan. Demo ini tidak terhubung ke marketplace atau ekspedisi mana pun.
              </p>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
