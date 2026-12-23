'use client';

import { useEffect } from 'react';
import { Button } from '@/komponen/ui/button';

export default function GalatPanel({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="flex grow flex-col items-start justify-center gap-5 px-4 py-10 sm:px-10">
      <h1 className="text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.045em] lg:text-[2.625rem]">Panel belum bisa dimuat</h1>
      <p className="max-w-[58ch] text-lg">Basis data tidak menjawab. Tunggu sebentar, lalu coba lagi.</p>
      <Button size="lg" className="font-semibold" onClick={retry}>Coba lagi</Button>
    </div>
  );
}
