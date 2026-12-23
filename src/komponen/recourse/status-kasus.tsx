import { Check, Circle, CircleDashed, LoaderCircle, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import type { StatusKasus, StatusKasusAkhir, StatusRun } from '@/bersama/nilai';
import { Badge } from '@/komponen/ui/badge';

type Tampilan = { teks: string; gaya: string; tanda?: ReactNode };

// 01-keputusan-teknis.md bagian 9.3. Setiap status punya teks, jadi tidak hanya dibedakan warna.
const NETRAL = 'px-0 text-muted-foreground';
const AKHIR: Record<StatusKasusAkhir, Tampilan> = {
  dana_masuk: { teks: 'Dana masuk', gaya: 'bg-berhasil text-berhasil-teks', tanda: <Check aria-hidden /> },
  hangus: { teks: 'Hangus', gaya: NETRAL, tanda: <CircleDashed aria-hidden /> },
  ditutup: { teks: 'Ditutup', gaya: NETRAL },
  diabaikan: { teks: 'Diabaikan', gaya: NETRAL },
  ditanggapi: { teks: 'Ditanggapi', gaya: NETRAL },
  lolos_otomatis: { teks: 'Lolos otomatis', gaya: NETRAL },
};
const BERHENTI: Tampilan = { teks: 'Agen berhenti', gaya: NETRAL };
const BERJALAN: Record<StatusRun, Tampilan> = {
  menunggu_manusia: { teks: 'Perlu keputusan', gaya: 'bg-keputusan font-semibold text-foreground', tanda: <UserRound aria-hidden /> },
  berjalan: { teks: 'Agen bekerja', gaya: 'px-0 text-foreground', tanda: <LoaderCircle aria-hidden /> },
  menunggu_pihak_luar: { teks: 'Menunggu ekspedisi', gaya: NETRAL, tanda: <Circle aria-hidden /> },
  selesai: BERHENTI,
  gagal: BERHENTI,
};

export const kasusSelesai = (s: StatusKasus): s is StatusKasusAkhir => s in AKHIR;

function tampilan(status: StatusKasus, statusRun: StatusRun | null): Tampilan {
  if (kasusSelesai(status)) return AKHIR[status];
  return statusRun ? BERJALAN[statusRun] : { teks: 'Belum dikerjakan', gaya: NETRAL };
}

export function StatusKasusLabel({ status, statusRun }: { status: StatusKasus; statusRun: StatusRun | null }) {
  const { teks, gaya, tanda } = tampilan(status, statusRun);
  return <Badge variant="ghost" className={gaya}>{tanda}{teks}</Badge>;
}
