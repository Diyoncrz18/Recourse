import type { Metadata } from 'next';
import Link from 'next/link';
import { GalatApi } from '@/bersama/galat';
import { db } from '@/db/klien';
import { PetaJalur } from '@/komponen/pasarsim/peta-jalur';
import { Button } from '@/komponen/ui/button';
import { tokoDariPanel } from '@/sim/otentikasi';
import { isiPanel } from '@/sim/repo-sim';

export const metadata: Metadata = { title: { absolute: 'Panel PasarSim' } };

export default async function HalamanPanel() {
  const toko = await tokoDariPanel(db).catch((e: unknown) => {
    if (e instanceof GalatApi) return null;
    throw e;
  });
  if (toko) return <PetaJalur {...await isiPanel(db, toko.id)} />;

  return (
    <div className="flex grow flex-col items-start justify-center gap-5 px-4 py-10 sm:px-10">
      <h1 className="text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.045em] lg:text-[2.625rem]">Panel belum terbuka</h1>
      <p className="max-w-[58ch] text-lg">Buka dasbor Recourse, lalu tekan &quot;Buka panel PasarSim&quot;.</p>
      <Button size="lg" className="font-semibold" asChild><Link href="/dasbor">Ke dasbor</Link></Button>
    </div>
  );
}
