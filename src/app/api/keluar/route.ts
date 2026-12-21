import { cookies } from 'next/headers';
import { pastikanTanpaBadan } from '@/bersama/badan';
import { jawabGalat, jawabJson } from '@/bersama/galat';
import { NAMA_KUKI, wajibToko } from '@/layanan/sesi';

export async function POST(req?: Request) {
  try {
    await wajibToko();
    await pastikanTanpaBadan(req);
    (await cookies()).delete(NAMA_KUKI);
    return jawabJson({ ok: true });
  } catch (e) {
    return jawabGalat(e);
  }
}
