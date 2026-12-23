import Link from 'next/link';
import type { ReactNode } from 'react';

export default function LayoutRecourse({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="wadah py-2 sm:py-3.5">
        <Link href="/" className="inline-flex min-h-11 items-center font-judul text-[1.75rem] tracking-tight">Recourse</Link>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
