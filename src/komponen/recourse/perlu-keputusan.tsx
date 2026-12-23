import { Check, UserRound } from 'lucide-react';
import Link from 'next/link';
import { namaJasaKirim, rupiah, waktuWib } from '@/bersama/format';
import { Tenggat } from '@/komponen/recourse/tenggat';
import { Button } from '@/komponen/ui/button';
import type { Papan } from '@/layanan/papan';

type Props = { perlu: Papan['perlu_keputusan']; kasus: Papan['kasus']; sekarang: Date };

// Satu pertanyaan sekaligus. Bidang kuning selalu berarti giliran pemilik (01-keputusan-teknis.md bagian 9).
export function PerluKeputusan({ perlu, kasus, sekarang }: Props) {
  if (perlu.length === 0) {
    return (
      <section aria-labelledby="judul-keputusan" className="bg-muted">
        <div className="wadah flex flex-col gap-1 py-7">
          <h2 id="judul-keputusan" className="flex items-center gap-2 font-semibold">
            <Check aria-hidden className="size-5 shrink-0" />Tidak ada yang perlu Anda putuskan
          </h2>
          <p>Bila agen butuh izin Anda, pertanyaannya muncul di sini. Klaim hanya dikirim dengan izin Anda.</p>
        </div>
      </section>
    );
  }

  const [{ kasus_id, judul, tenggat }] = perlu;
  const k = kasus.find(({ id }) => id === kasus_id);
  return (
    <section aria-labelledby="judul-keputusan" className="bg-keputusan">
      <div className="wadah grid items-end gap-x-14 gap-y-6 py-8 sm:py-12 lg:grid-cols-[3fr_2fr]">
        <div className="flex flex-col items-start gap-4">
          <p className="flex items-center gap-2 font-semibold">
            <UserRound aria-hidden className="size-5 shrink-0" />Perlu keputusan Anda, 1 dari {perlu.length}
          </p>
          <h2 id="judul-keputusan" className="font-judul text-[2.625rem] leading-[1.05] text-balance sm:text-6xl">
            {judul}
          </h2>
          {k && k.nilai_klaim !== null && (
            <p className="text-lg">Nilai klaim {rupiah(k.nilai_klaim)}, {namaJasaKirim(k.jasa_kirim)}</p>
          )}
          {tenggat && (
            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-lg font-semibold">
              <Tenggat tenggat={tenggat} sekarang={sekarang} />
              <span>sampai {waktuWib(new Date(tenggat))}</span>
            </p>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <Button size="lg" asChild><Link href={`/kasus/${kasus_id}`}>Periksa dan putuskan</Link></Button>
          <p>Tidak ada yang dikirim sebelum Anda menyetujuinya.</p>
        </div>
      </div>
    </section>
  );
}
