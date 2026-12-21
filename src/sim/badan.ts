import type { ZodType } from 'zod';
import { GalatApi } from '@/bersama/galat';

const tidakSah = () => new GalatApi(422, 'BADAN_TIDAK_SAH', 'Badan permintaan tidak sah.');

export async function bacaBadan<T>(req: Request, skema: ZodType<T>): Promise<T> {
  let isi: unknown;
  try {
    // req.json() mengganti bita rusak dengan U+FFFD sehingga dua kunci idempotensi bisa sama.
    const teks = new TextDecoder('utf-8', { fatal: true }).decode(await req.arrayBuffer());
    isi = JSON.parse(teks);
  } catch {
    throw tidakSah();
  }
  const hasil = skema.safeParse(isi);
  if (!hasil.success) throw tidakSah();
  return hasil.data;
}

export async function pastikanTanpaBadan(req: Request) {
  if ((await req.arrayBuffer()).byteLength > 0) {
    throw new GalatApi(422, 'BADAN_TIDAK_SAH', 'Kirim permintaan tanpa badan.');
  }
}
