import { cookies } from 'next/headers';
import { pastikanTanpaBadan } from '@/bersama/badan';
import { GalatApi, jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import type { BarisToko } from '@/db/tipe';
import { produksi } from '@/layanan/lingkungan';
import { GalatPasar } from '@/layanan/pasar-klien';
import { NAMA_KUKI, buatTokoDemo, tokoDariSesi } from '@/layanan/sesi';

function jawaban({ nama, jenis }: BarisToko, status: number) {
  return jawabJson({ toko: { nama, jenis }, arahkan: '/dasbor' }, status);
}

export async function POST(req?: Request) {
  try {
    await pastikanTanpaBadan(req);
    const lama = await tokoDariSesi();
    if (lama) return jawaban(lama, 200);

    const baru = await buatTokoDemo(db, 'pengunjung');
    (await cookies()).set(NAMA_KUKI, baru.token_sesi, {
      httpOnly: true, sameSite: 'lax', secure: produksi(), path: '/',
    });
    return jawaban(baru, 201);
  } catch (e) {
    if (e instanceof GalatPasar) {
      return jawabGalat(new GalatApi(502, 'PASAR_TIDAK_MENJAWAB', 'PasarSim tidak menjawab. Coba lagi.'));
    }
    return jawabGalat(e);
  }
}
