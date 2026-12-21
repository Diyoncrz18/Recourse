import type * as z from 'zod';
import { GalatApi } from '@/bersama/galat';

const tidakSah = () => new GalatApi(422, 'BADAN_TIDAK_SAH', 'Badan permintaan tidak sah.');

export async function bacaJson(pesan: Request | Response): Promise<unknown> {
  // Pembaca JSON bawaan mengganti bita rusak dengan U+FFFD sehingga dua kunci idempotensi bisa sama.
  const teks = new TextDecoder('utf-8', { fatal: true }).decode(await pesan.arrayBuffer());
  return JSON.parse(teks);
}

export async function bacaBadan<T>(req: Request, skema: z.ZodType<T>): Promise<T> {
  let isi: unknown;
  try {
    isi = await bacaJson(req);
  } catch {
    throw tidakSah();
  }
  const hasil = skema.safeParse(isi);
  if (!hasil.success) throw tidakSah();
  return hasil.data;
}

export async function pastikanTanpaBadan(req?: Request) {
  if (req && (await req.arrayBuffer()).byteLength > 0) {
    throw new GalatApi(422, 'BADAN_TIDAK_SAH', 'Kirim permintaan tanpa badan.');
  }
}
