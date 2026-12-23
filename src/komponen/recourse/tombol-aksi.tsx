'use client';

import { LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { kirim, pesanGalat } from '@/komponen/recourse/kirim';
import { Button } from '@/komponen/ui/button';

type Props = { jalur: string; tujuan: string; label: string; labelSibuk: string; ukuran?: 'default' | 'lg' };

export function TombolAksi({ jalur, tujuan, label, labelSibuk, ukuran }: Props) {
  const router = useRouter();
  const [sibuk, mulai] = useTransition();
  const [pesan, aturPesan] = useState('');

  function jalankan() {
    aturPesan('');
    mulai(async () => {
      const galat = await kirim(jalur).then(() => '', pesanGalat);
      // Transisi sesudah await harus dibuka lagi supaya tombol tetap sibuk sampai halaman baru siap.
      mulai(() => {
        aturPesan(galat);
        if (!galat) router.push(tujuan);
      });
    });
  }

  return (
    <>
      <Button size={ukuran} disabled={sibuk} onClick={jalankan}>
        {sibuk && <LoaderCircle aria-hidden className="animate-spin motion-reduce:animate-none" />}
        {sibuk ? labelSibuk : label}
      </Button>
      {/* Baris sendiri di bawah tombol induknya, supaya tombol tidak bergeser. Saat kosong tetap ada bagi pembaca layar. */}
      <p aria-live="polite" className="order-last w-full text-sm empty:sr-only">{pesan}</p>
    </>
  );
}
