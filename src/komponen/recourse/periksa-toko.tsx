'use client';

import { LoaderCircle, RotateCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { GalatApi } from '@/bersama/galat';
import { bacaKabar, TIPE_KABAR } from '@/bersama/kabar-periksa';
import type { LangkahSelesai } from '@/bersama/kabar-periksa';
import { AlurPeriksa, ringkasLangkah } from '@/komponen/recourse/alur-periksa';
import { kirim, pesanGalat } from '@/komponen/recourse/kirim';
import { Button } from '@/komponen/ui/button';

// Server sering selesai dalam sekejap. Tiap langkah ditahan sebentar di layar supaya sempat dibaca.
const JEDA_MS = 500;
const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Dipasang di dalam wadah flex-wrap: alurnya mengisi baris sendiri di bawah tombol.
export function PeriksaToko() {
  const router = useRouter();
  const [alur, aturAlur] = useState<{ selesai: LangkahSelesai[]; galat: string } | null>(null);
  const [memeriksa, aturMemeriksa] = useState(false);
  const [memuat, mulaiMemuat] = useTransition();
  const sibuk = memeriksa || memuat;

  async function periksa() {
    let selesai: LangkahSelesai[] = [];
    aturMemeriksa(true);
    aturAlur({ selesai, galat: '' });
    let sejak = Date.now();
    try {
      for await (const kabar of bacaKabar(await kirim('/api/periksa', { accept: TIPE_KABAR }))) {
        await tunggu(sejak + JEDA_MS - Date.now());
        sejak = Date.now();
        if ('galat' in kabar) throw new GalatApi(502, kabar.galat.kode, kabar.galat.pesan);
        selesai = [...selesai, kabar];
        aturAlur({ selesai, galat: '' });
      }
      if (selesai.at(-1)?.langkah !== 'simpan') throw new Error('Aliran kabar terputus.');
      mulaiMemuat(async () => {
        router.refresh();
        await tunggu(JEDA_MS);
      });
    } catch (e) {
      aturAlur({ selesai, galat: pesanGalat(e) });
    } finally {
      aturMemeriksa(false);
    }
  }

  const terakhir = alur?.selesai.at(-1);
  const judul = sibuk ? 'Memeriksa toko' : alur?.galat ? 'Pemeriksaan berhenti' : 'Selesai diperiksa';
  const kabarAkhir = alur?.galat || (terakhir && ringkasLangkah(terakhir));

  return (
    <>
      <Button variant="outline" disabled={sibuk} onClick={periksa} className="w-full sm:w-auto">
        {sibuk ? <LoaderCircle aria-hidden className="animate-spin motion-reduce:animate-none" /> : <RotateCw aria-hidden />}
        {sibuk ? 'Memeriksa toko' : 'Periksa sekarang'}
      </Button>
      {/* Pembaca layar cukup mendengar awal dan akhirnya, bukan kelima langkah. */}
      <p aria-live="polite" className="sr-only">{alur && (sibuk ? judul : `${judul}. ${kabarAkhir}`)}</p>
      {alur && (
        <section aria-label="Alur pemeriksaan" className="order-last mt-1 flex w-full flex-col gap-3 border-t py-4">
          <div className="flex min-h-11 items-center justify-between gap-4">
            <h2 className="font-semibold">{judul}</h2>
            {!sibuk && <Button variant="ghost" className="-mr-5" onClick={() => aturAlur(null)}>Tutup</Button>}
          </div>
          <AlurPeriksa {...alur} papanBaru={!sibuk && !alur.galat} />
        </section>
      )}
    </>
  );
}
