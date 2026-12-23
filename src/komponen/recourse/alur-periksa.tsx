import { cn } from 'cn';
import { Check, LoaderCircle, X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { LangkahSelesai } from '@/bersama/kabar-periksa';

type Status = 'selesai' | 'berjalan' | 'gagal' | 'menunggu';

// Urutannya sama dengan urutan kerja sinkronkanToko. Langkah terakhir dikerjakan peramban.
const NAMA = [
  'Mengambil data toko', 'Mencari paket yang hilang', 'Memeriksa tenggat kasus', 'Menyimpan hasil', 'Memperbarui papan',
];

const TANDA: Record<Status, { gaya: string; ikon?: ReactNode }> = {
  selesai: { gaya: 'border-foreground bg-foreground text-background', ikon: <Check /> },
  berjalan: { gaya: 'border-foreground bg-background', ikon: <LoaderCircle className="animate-spin motion-reduce:animate-none" /> },
  gagal: { gaya: 'border-foreground bg-background', ikon: <X /> },
  menunggu: { gaya: 'border-border bg-background' },
};

export function ringkasLangkah(k: LangkahSelesai): string {
  switch (k.langkah) {
    case 'ambil_data': return `${k.pesanan} pesanan, ${k.pencairan} pencairan`;
    case 'cari_paket':
      if (k.ditemukan === 0) return 'Tidak ada paket hilang';
      return `${k.ditemukan} paket, ${k.baru > 0 ? `${k.baru} baru` : 'semua sudah tercatat'}`;
    case 'cek_tenggat': return k.lewat > 0 ? `${k.lewat} kasus baru lewat tenggat` : 'Tidak ada yang baru lewat';
    case 'simpan':
      return [k.kasus_baru > 0 && `${k.kasus_baru} kasus baru`, k.kasus_berubah > 0 && `${k.kasus_berubah} kasus hangus`]
        .filter(Boolean).join(', ') || 'Tidak ada perubahan';
  }
}

type Props = { selesai: LangkahSelesai[]; galat: string; papanBaru: boolean };

export function AlurPeriksa({ selesai, galat, papanBaru }: Props) {
  const jumlahSelesai = selesai.length + (papanBaru ? 1 : 0);
  return (
    <ol className="grid lg:grid-cols-5">
      {NAMA.map((nama, i) => {
        const status: Status = i < jumlahSelesai ? 'selesai' : i > jumlahSelesai ? 'menunggu' : galat ? 'gagal' : 'berjalan';
        const ket = {
          selesai: selesai[i] ? ringkasLangkah(selesai[i]) : 'Papan sudah terbaru', berjalan: 'Sedang berjalan', gagal: galat,
          menunggu: galat ? 'Belum dijalankan' : 'Menunggu',
        }[status];
        return (
          <li
            key={nama} data-status={status} aria-current={status === 'berjalan' ? 'step' : undefined}
            className="relative flex gap-3 pb-5 last:pb-0 lg:flex-col lg:gap-2.5 lg:pr-5 lg:pb-0"
          >
            {i < NAMA.length - 1 && (
              <span aria-hidden className={cn(
                'absolute top-8 bottom-1 left-[13px] w-0.5 transition-colors lg:top-[13px] lg:right-1.5 lg:bottom-auto lg:left-[34px] lg:h-0.5 lg:w-auto',
                status === 'selesai' ? 'bg-foreground' : 'bg-border',
              )} />
            )}
            <span aria-hidden className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors [&_svg]:size-4', TANDA[status].gaya,
            )}>
              {TANDA[status].ikon}
            </span>
            <span className={cn('flex flex-col', status === 'menunggu' && 'text-muted-foreground')}>
              <span className="font-medium">{nama}</span>
              <span className={cn('text-sm', status !== 'gagal' && 'text-muted-foreground')}>{ket}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
