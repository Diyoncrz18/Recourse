import { GalatApi } from '@/bersama/galat';

type Opsi = { accept?: string; badan?: unknown };

export async function kirim(jalur: string, { accept = 'application/json', badan: isi }: Opsi = {}): Promise<Response> {
  const r = await fetch(jalur, {
    method: 'POST', headers: { Accept: accept, ...(isi !== undefined && { 'Content-Type': 'application/json' }) },
    body: JSON.stringify(isi),
  });
  if (r.ok) return r;
  const badan: { galat?: { kode?: string; pesan?: string } } | null = await r.json().catch(() => null);
  throw new GalatApi(r.status, badan?.galat?.kode ?? 'GALAT_SERVER', badan?.galat?.pesan ?? 'Permintaan gagal. Coba lagi.');
}

export const pesanGalat = (e: unknown) =>
  e instanceof GalatApi ? e.message : 'Server tidak bisa dihubungi. Periksa koneksi Anda, lalu coba lagi.';
