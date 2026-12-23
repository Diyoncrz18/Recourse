import { Clock } from 'lucide-react';
import { HARI_MS } from '@/bersama/aturan';
import { sisaWaktu, tanggalPendek } from '@/bersama/format';
import { Badge } from '@/komponen/ui/badge';

// Merah hanya untuk tenggat di bawah 24 jam (01-keputusan-teknis.md bagian 9).
export function Tenggat({ tenggat, sekarang }: { tenggat: string; sekarang: Date }) {
  const batas = new Date(tenggat);
  const sisa = batas.getTime() - sekarang.getTime();
  const teks = (
    <time dateTime={tenggat} className="inline-block first-letter:uppercase">
      {sisaWaktu(sekarang, batas)}{sisa < 0 && ` ${tanggalPendek(batas)}`}
    </time>
  );
  return sisa >= 0 && sisa < HARI_MS ? <Badge variant="destructive"><Clock aria-hidden />{teks}</Badge> : teks;
}
