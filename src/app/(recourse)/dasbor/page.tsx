import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { rupiah, waktuWib } from '@/bersama/format';
import { nilaiMasihDikejar } from '@/inti/kalkulator';
import { PapanUang } from '@/komponen/recourse/papan-uang';
import { PeriksaToko } from '@/komponen/recourse/periksa-toko';
import { PerluKeputusan } from '@/komponen/recourse/perlu-keputusan';
import { TabelKasus } from '@/komponen/recourse/tabel-kasus';
import { buatLingkungan } from '@/layanan/lingkungan';
import { hitungPapan } from '@/layanan/papan';
import { tokoDariSesi } from '@/layanan/sesi';

export const metadata: Metadata = { title: 'Dasbor' };

export default async function Dasbor() {
  const toko = await tokoDariSesi();
  if (!toko) redirect('/');
  const papan = await hitungPapan(buatLingkungan(toko), toko);
  const sekarang = new Date(papan.waktu_sim);
  const dikejar = nilaiMasihDikejar(papan.kasus);

  return (
    <>
      <div className="bg-muted text-[0.9375rem]">
        <div className="wadah flex flex-wrap items-center gap-x-4 gap-y-2 py-3 lg:py-2.5">
          <p className="w-full lg:mr-auto lg:w-auto">
            Simulasi. Toko, pesanan, dan uangnya buatan.{' '}
            {/* Bukan Link: pramuat Next.js akan membuka tautan bertoken ini sebelum ditekan. */}
            <a href={papan.toko.url_panel} className="font-medium underline underline-offset-4">Buka panel PasarSim</a>
          </p>
          <p>Jam simulasi: <time dateTime={papan.waktu_sim} className="font-semibold">{waktuWib(sekarang)}</time></p>
          <PeriksaToko />
        </div>
      </div>

      <section aria-labelledby="judul-uang" className="wadah flex flex-col gap-6 pt-7 pb-8 sm:py-10">
        <div className="flex flex-col gap-2">
          <p className="font-medium">{papan.toko.nama}</p>
          <h1 id="judul-uang" className="font-judul text-[2.625rem] leading-[1.05] text-balance sm:text-6xl">
            {dikejar > 0 ? `${rupiah(dikejar)} masih bisa dikejar` : 'Tidak ada uang yang perlu dikejar sekarang'}
          </h1>
          <p className="text-muted-foreground">Uang Anda, 30 hari terakhir</p>
        </div>
        <PapanUang uang={papan.uang} />
      </section>

      <PerluKeputusan perlu={papan.perlu_keputusan} kasus={papan.kasus} sekarang={sekarang} />

      <section aria-labelledby="judul-kasus" className="wadah flex flex-col gap-3 pt-8 pb-14 sm:pt-11">
        <h2 id="judul-kasus" className="font-judul text-3xl sm:text-4xl">Antrian kasus</h2>
        {papan.kasus.length > 0 ? <TabelKasus kasus={papan.kasus} sekarang={sekarang} /> : (
          <p className="max-w-[58ch]">
            Belum ada paket hilang di toko ini. Tekan &quot;Periksa sekarang&quot; untuk memeriksa pesanan terbaru. Bila ada
            paket yang macet, kasusnya muncul di sini beserta tenggatnya.
          </p>
        )}
      </section>
    </>
  );
}
