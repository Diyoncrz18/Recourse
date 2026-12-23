import { cookies } from 'next/headers';
import { pastikanTanpaBadan } from '@/bersama/badan';
import { jawabGalat, jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';
import type { BarisToko } from '@/db/tipe';
import { buatLingkungan, produksi } from '@/layanan/lingkungan';
import { galatUntukKlien } from '@/layanan/pasar-klien';
import { NAMA_KUKI, buatTokoDemo, hapusTokoDemo, tokoDariSesi } from '@/layanan/sesi';
import { sinkronkanToko } from '@/layanan/sinkron';

function jawaban({ nama, jenis }: BarisToko, status: number) {
  return jawabJson({ toko: { nama, jenis }, arahkan: '/dasbor' }, status);
}

export async function POST(req?: Request) {
  try {
    await pastikanTanpaBadan(req);
    const lama = await tokoDariSesi();
    if (lama) return jawaban(lama, 200);

    const baru = await buatTokoDemo(db, 'pengunjung');
    try {
      await sinkronkanToko(buatLingkungan(baru), baru.id);
    } catch (e) {
      await hapusTokoDemo(db, baru);
      throw e;
    }
    (await cookies()).set(NAMA_KUKI, baru.token_sesi, {
      httpOnly: true, sameSite: 'lax', secure: produksi(), path: '/',
    });
    return jawaban(baru, 201);
  } catch (e) {
    return jawabGalat(galatUntukKlien(e));
  }
}
