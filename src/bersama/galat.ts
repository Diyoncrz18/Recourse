// Galat yang memang diharapkan: kodenya terdaftar di 03-kontrak-api.md bagian F.
export class GalatApi extends Error {
  constructor(
    public readonly status: number,
    public readonly kode: string,
    pesan: string,
  ) {
    super(pesan);
    this.name = 'GalatApi';
  }
}

export function jawabJson(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

export function jawabGalat(e: unknown): Response {
  if (e instanceof GalatApi) {
    return jawabJson({ galat: { kode: e.kode, pesan: e.message } }, e.status);
  }
  // Isi galat asli tetap di log server, klien hanya menerima pesan umum.
  console.error(e);
  return jawabJson({ galat: { kode: 'GALAT_SERVER', pesan: 'Terjadi galat di server.' } }, 500);
}
