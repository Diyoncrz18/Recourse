'use client';

import { useEffect } from 'react';
import { Button } from '@/komponen/ui/button';

export default function GalatDasbor({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="wadah flex flex-1 flex-col items-start justify-center gap-5 pb-16">
      <h1 className="font-judul text-[2.625rem] leading-[1.05] text-balance sm:text-6xl">Dasbor belum bisa dimuat</h1>
      <p className="max-w-[58ch] text-lg">
        PasarSim atau basis data tidak menjawab. Kasus Anda tetap tersimpan. Tunggu sebentar, lalu coba lagi.
      </p>
      <Button onClick={retry}>Coba lagi</Button>
    </div>
  );
}
