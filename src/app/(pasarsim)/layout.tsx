import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export default function LayoutPasarsim({ children }: { children: ReactNode }) {
  return (
    <div className="tema-pasarsim flex min-h-dvh flex-col bg-pasarsim leading-[1.4] text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-x-1.5 bg-pasarsim-pita px-3 py-0.5 text-sm text-background sm:gap-x-5 sm:px-10 sm:text-[0.9375rem]">
        <strong className="py-2 font-semibold tracking-[-0.02em] sm:tracking-normal">SIMULASI, bukan marketplace sungguhan</strong>
        {/* Garis fokus biru tidak terlihat di atas pita gelap. */}
        <Link href="/dasbor" className="inline-flex min-h-11 items-center gap-1 font-medium focus-visible:-outline-offset-3 focus-visible:outline-current">
          <ChevronLeft aria-hidden className="size-4.5" />Recourse
        </Link>
      </header>
      <main className="flex grow flex-col">{children}</main>
    </div>
  );
}
