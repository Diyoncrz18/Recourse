export type HasilSinkron = { waktu_sim: string; kasus_baru: number; kasus_berubah: number };

// 03-kontrak-api.md bagian A.4, POST /api/periksa. Satu kabar dikirim sesudah satu langkah selesai.
export type LangkahSelesai =
  | { langkah: 'ambil_data'; pesanan: number; pencairan: number }
  | { langkah: 'cari_paket'; ditemukan: number; baru: number }
  | { langkah: 'cek_tenggat'; lewat: number }
  | ({ langkah: 'simpan' } & HasilSinkron);
export type KabarPeriksa = LangkahSelesai | { galat: { kode: string; pesan: string } };

export const TIPE_KABAR = 'application/x-ndjson';

export async function* bacaKabar(r: Response): AsyncGenerator<KabarPeriksa> {
  if (!r.body) return;
  const pembaca = r.body.getReader();
  const pengurai = new TextDecoder();
  let sisa = '';
  for (;;) {
    const { done, value } = await pembaca.read();
    if (done) return;
    const baris = (sisa + pengurai.decode(value, { stream: true })).split('\n');
    sisa = baris.pop() ?? '';
    for (const b of baris) yield JSON.parse(b);
  }
}
