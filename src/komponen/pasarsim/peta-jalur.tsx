'use client';

import { cn } from 'cn';
import {
  Check, CircleCheck, FileText, House, LoaderCircle, PackageQuestionMark, SkipForward, Store, Truck, Warehouse, X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import type { ReactNode } from 'react';
import { HARI_MS, JAM_MS } from '@/bersama/aturan';
import { hariTanggal, namaJasaKirim, rupiah } from '@/bersama/format';
import { GalatApi } from '@/bersama/galat';
import { GambarProduk } from '@/komponen/pasarsim/gambar-produk';
import { HilangkanPaket, PutusanKlaim } from '@/komponen/pasarsim/tombol-panel';
import type { Jalankan } from '@/komponen/pasarsim/tombol-panel';
import { kirim, pesanGalat } from '@/komponen/recourse/kirim';
import { Button } from '@/komponen/ui/button';
import type { IsiPanel } from '@/sim/repo-sim';

type Paket = IsiPanel['paket'][number];
type Klaim = IsiPanel['klaim'][number];

const STASIUN: Record<string, string> = { transit: 'Di jalan', tiba_di_gudang: 'Bekasi', terkirim: 'Sampai', hilang: 'Hilang' };
// Kode dijemput dan paket yang belum punya pelacakan masih di gudang asal.
export const stasiunPaket = (kode: string | null) => STASIUN[kode ?? ''] ?? 'Gudang';

const terlambat = (p: Paket, sekarang: Date) => p.estimasi_tiba < sekarang;
const hariWib = (w: Date) => Math.floor((w.getTime() + 7 * JAM_MS) / HARI_MS);

export function keteranganPaket(p: Paket, sekarang: Date): string {
  if (p.status === 'hilang') return 'Hilang';
  if (terlambat(p, sekarang)) return 'Terlambat';
  const hari = hariWib(p.estimasi_tiba) - hariWib(sekarang);
  return hari === 0 ? 'Hari ini' : hari === 1 ? 'Besok' : `${hari} hari`;
}

const menungguPutusan = (k: Klaim) => k.status === 'menunggu' || k.status_banding === 'menunggu';

export function teksPutusan(k: Klaim): string {
  if (k.status === 'ditolak') return k.status_banding === 'ditolak' ? 'Banding ditolak' : 'Ditolak';
  return `${k.status === 'disetujui' ? 'Dibayar' : 'Ditawar'} ${rupiah(k.nilai_disetujui ?? 0)}`;
}

type PropsStasiun = { nama: string; ikon: LucideIcon; jumlah?: number; putus?: boolean; ujung?: boolean; className?: string; children?: ReactNode };

// Jalurnya menurun sampai 1023 px dan mendatar mulai 1024 px.
function Stasiun({ nama, ikon: Ikon, jumlah, putus, ujung, className, children }: PropsStasiun) {
  return (
    <section aria-label={nama} className={cn('relative flex min-w-0 gap-3.5 lg:block', className)}>
      {!ujung && (
        <span aria-hidden className={cn(
          'absolute top-12 bottom-0 left-5 border-l-8 lg:top-6 lg:right-0 lg:bottom-auto lg:left-14 lg:border-t-8 lg:border-l-0',
          putus ? 'border-dotted border-pasarsim-putus' : 'border-pasarsim-jalur',
        )} />
      )}
      {nama === 'Di jalan' && (
        <span aria-hidden className="absolute top-14 bottom-0 left-6 hidden border-l-8 border-dotted border-pasarsim-putus lg:block" />
      )}
      <span className={cn(
        'relative z-1 flex size-12 shrink-0 items-center justify-center rounded-full text-background lg:size-14',
        putus ? 'bg-pasarsim-putus' : 'bg-pasarsim-jalur',
      )}>
        <Ikon aria-hidden className="size-6.5 lg:size-7.5" />
      </span>
      <div className={cn('min-w-0 grow pt-[11px] pb-6.5 lg:pt-2.5 lg:pr-5.5 lg:pb-5 lg:pl-1', nama === 'Di jalan' && 'lg:pl-11.5')}>
        <h2 className="mb-2.5 text-lg leading-[1.4] font-semibold tracking-[-0.01em] lg:mb-3">
          {nama}{jumlah !== undefined && <span className="font-medium text-muted-foreground"> {jumlah}</span>}
        </h2>
        <ul className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-[repeat(auto-fill,5.75rem)] lg:gap-x-3">{children}</ul>
      </div>
    </section>
  );
}

type PropsKartu = { nomor: string; produk: string; ket?: string; dipilih?: boolean; pilih?: () => void };

// Tanpa `pilih` berarti paketnya sudah hilang: garis tepinya putus-putus dan tidak bisa ditekan.
function Kartu({ nomor, produk, ket, dipilih, pilih }: PropsKartu) {
  const isi = (
    <>
      <span className={cn(
        'flex aspect-square items-center justify-center rounded-[1.125rem] border-[3px] bg-background',
        !pilih ? 'border-dashed border-pasarsim-putus' : dipilih ? 'border-foreground' : 'border-transparent',
      )}>
        <GambarProduk nama={produk} className={cn('size-12 lg:size-14.5', !pilih && 'opacity-35')} />
      </span>
      {dipilih && (
        <span aria-hidden className="absolute -top-[7px] -right-[7px] flex size-6.5 items-center justify-center rounded-full bg-foreground text-background">
          <Check className="size-[15px]" strokeWidth={3} />
        </span>
      )}
      <span className="mt-2 flex flex-wrap justify-between gap-x-2 px-1 text-[0.9375rem] leading-[1.35]">
        <span className="font-semibold">{nomor}</span>
        {ket && <span className="text-muted-foreground">{ket}</span>}
      </span>
    </>
  );
  return (
    <li id={nomor} className="min-w-0">
      {pilih ? (
        // Jarak gulir membuat kartu yang difokus papan ketik tidak tertutup baris judul dan bilah bawah.
        <button
          type="button" aria-pressed={dipilih} aria-label={[nomor, produk, ket?.toLowerCase()].filter(Boolean).join(', ')}
          onClick={pilih} className="relative block w-full cursor-pointer scroll-mt-40 scroll-mb-72 rounded-[1.125rem] text-left lg:scroll-mt-28 lg:scroll-mb-40"
        >
          {isi}
        </button>
      ) : isi}
    </li>
  );
}

export function PetaJalur({ sekarang, paket, jumlahSampai, klaim }: IsiPanel) {
  const router = useRouter();
  const [sibuk, mulai] = useTransition();
  const [kabar, aturKabar] = useState<{ teks: string; gagal: boolean; tuju?: string } | null>(null);
  const [pilihan, aturPilihan] = useState('');

  // Jalur Hilang sering ada di luar layar, jadi paket yang baru dihilangkan digulirkan ke tengah.
  useEffect(() => {
    if (!kabar?.tuju) return;
    const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(kabar.tuju)?.scrollIntoView({ block: 'center', behavior: diam ? 'auto' : 'smooth' });
  }, [kabar]);

  // Satu paket hanya tampil di satu tempat, jadi yang sudah punya klaim keluar dari jalur utama.
  const diklaim = new Set(klaim.flatMap((k) => k.nomor_pesanan));
  const diJalur = paket.filter((p) => !diklaim.has(p.nomor));
  const bisaHilang = diJalur.filter((p) => p.status === 'dikirim');
  const klaimDipilih = klaim.find((k) => k.id === pilihan && menungguPutusan(k));
  // Paket yang terlambat sudah punya kasus. Pilihan awalnya paket lain, supaya menghilangkannya memunculkan kasus baru.
  const paketDipilih = klaimDipilih ? undefined
    : bisaHilang.find((p) => p.nomor === pilihan) ?? bisaHilang.find((p) => !terlambat(p, sekarang));
  const dipilih = klaimDipilih ?? paketDipilih;

  const jalankan: Jalankan = ({ jalur, badan, kabar: susunKabar, tuju }) => {
    mulai(async () => {
      const hasil = await kirim(jalur, { badan }).then(async (r) => ({ teks: await susunKabar(r), galat: null }))
        .catch((galat: unknown) => ({ teks: pesanGalat(galat), galat }));
      // Transisi sesudah await harus dibuka lagi supaya tombol tetap sibuk sampai isi baru siap.
      mulai(() => {
        aturKabar(hasil.galat === null ? { teks: hasil.teks, gagal: false, tuju } : { teks: hasil.teks, gagal: true });
        // Galat yang dijawab server berarti layar ini sudah basi, misalnya klaimnya diputuskan dari tab lain.
        if (hasil.galat === null || hasil.galat instanceof GalatApi) router.refresh();
      });
    });
  };
  const majukan = () => jalankan({
    jalur: '/sim/panel/jam/maju', kabar: async (r) => `Sekarang ${hariTanggal(new Date((await r.json()).sekarang))}`,
  });

  const kartuDi = (nama: string) => diJalur.filter((p) => stasiunPaket(p.kode) === nama).map((p) => (
    <Kartu
      key={p.nomor} nomor={p.nomor} produk={p.nama_produk} ket={keteranganPaket(p, sekarang)} dipilih={p === paketDipilih}
      pilih={p.status === 'dikirim' ? () => aturPilihan(p.nomor) : undefined}
    />
  ));
  const IkonKabar = kabar?.gagal ? X : Check;

  return (
    <>
      {/* Menempel supaya kabar tetap terlihat saat halaman digulir. Di layar pendek tempatnya dipakai isi. */}
      <div className="top-0 z-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-pasarsim px-4 pt-4.5 pb-5 sm:px-10 lg:pb-4.5 [@media(min-height:37.5rem)]:sticky">
        <h1 className="text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.045em] lg:text-[2.625rem]">{hariTanggal(sekarang)}</h1>
        <p role="status" className="order-last flex w-full items-center gap-2.5 rounded-3xl bg-foreground py-[11px] pr-5 pl-4 font-semibold text-background empty:sr-only lg:order-none lg:ml-auto lg:w-auto [&_svg]:size-5 [&_svg]:shrink-0">
          {sibuk ? <><LoaderCircle aria-hidden className="animate-spin motion-reduce:animate-none" />Memproses</>
            : kabar && <><IkonKabar aria-hidden strokeWidth={3} />{kabar.teks}</>}
        </p>
        <Button
          size="lg" disabled={sibuk} onClick={majukan}
          className="min-h-12.5 bg-pasarsim-jalur text-[1.0625rem] font-semibold hover:bg-pasarsim-jalur/90 has-[>svg]:px-4.5 lg:min-h-14 lg:text-lg lg:has-[>svg]:px-6"
        >
          <SkipForward aria-hidden className="size-5" />Maju 1 hari
        </Button>
      </div>

      <div className="grow px-4 pt-1 sm:px-10 lg:grid lg:grid-cols-4 lg:content-start lg:pt-1.5">
        <Stasiun nama="Gudang" ikon={Warehouse}>{kartuDi('Gudang')}</Stasiun>
        <Stasiun nama="Di jalan" ikon={Truck}>{kartuDi('Di jalan')}</Stasiun>
        <Stasiun nama="Bekasi" ikon={Store}>{kartuDi('Bekasi')}</Stasiun>
        <Stasiun nama="Sampai" ikon={House} jumlah={jumlahSampai} ujung />
        <Stasiun nama="Hilang" ikon={PackageQuestionMark} putus className="mt-1.5 lg:col-start-2 lg:mt-0">{kartuDi('Hilang')}</Stasiun>
        <Stasiun nama="Klaim" ikon={FileText} putus>
          {klaim.filter(menungguPutusan).map((k) => (
            <Kartu
              key={k.id} nomor={k.nomor_pesanan.join(', ')} produk={k.nama_produk} dipilih={k === klaimDipilih}
              ket={k.status_banding === 'menunggu' ? 'Banding' : undefined} pilih={() => aturPilihan(k.id)}
            />
          ))}
        </Stasiun>
        <Stasiun nama="Diputuskan" ikon={CircleCheck} putus ujung>
          {klaim.filter((k) => !menungguPutusan(k)).map((k) => (
            <li key={k.id} className="col-span-full leading-[1.35]">
              <span className="block font-semibold">{k.nomor_pesanan.join(', ')}</span>{teksPutusan(k)}
            </li>
          ))}
        </Stasiun>
      </div>

      <section
        aria-label="Pilihan"
        className="sticky bottom-0 z-2 rounded-t-3xl bg-background px-4 pt-4 pb-5 sm:px-10 lg:rounded-t-[1.75rem] lg:pb-4"
      >
        {dipilih ? (
          <div className="flex flex-wrap items-center gap-3.5 lg:gap-x-5">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-[1.125rem] bg-pasarsim lg:size-21">
              <GambarProduk nama={dipilih.nama_produk} className="size-11.5 lg:size-15" />
            </span>
            <div className="min-w-0 grow basis-48">
              <p className="text-2xl leading-[1.15] font-semibold tracking-[-0.035em] lg:text-3xl">
                {klaimDipilih ? rupiah(klaimDipilih.nilai_diminta) : paketDipilih?.nomor}
              </p>
              <p className="mt-[3px] text-muted-foreground">
                {klaimDipilih && `${klaimDipilih.status_banding === 'menunggu' ? 'Banding ' : ''}${klaimDipilih.nomor_pesanan.join(', ')}, ${klaimDipilih.bukti.length} bukti terlampir`}
                {paketDipilih && `${paketDipilih.nama_produk}, ${namaJasaKirim(paketDipilih.jasa_kirim)}`}
              </p>
            </div>
            <div className={cn('w-full', klaimDipilih ? 'lg:w-140' : 'sm:w-65')}>
              {klaimDipilih && <PutusanKlaim key={klaimDipilih.id} klaim={klaimDipilih} sibuk={sibuk} jalankan={jalankan} />}
              {paketDipilih && <HilangkanPaket nomor={paketDipilih.nomor} sibuk={sibuk} jalankan={jalankan} />}
            </div>
          </div>
        ) : <p className="py-3">Pilih paket atau klaim di jalur. Pesanan baru datang setiap kali Anda menekan &quot;Maju 1 hari&quot;.</p>}
      </section>
    </>
  );
}
