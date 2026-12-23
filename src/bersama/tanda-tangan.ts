// 03-kontrak-api.md bagian D. Dipakai pengirim di PasarSim dan penerima di Recourse.
import { createHmac, timingSafeEqual } from 'node:crypto';

export function tandaTangani(badan: string, rahasia: string): string {
  // createHmac menerima kunci kosong, sehingga siapa pun bisa membuat tanda tangan yang cocok.
  if (!rahasia) throw new Error('WEBHOOK_SECRET belum diisi.');
  return 'sha256=' + createHmac('sha256', rahasia).update(badan).digest('hex');
}

export function verifikasiTandaTangan(badan: string, tandaTangan: string | null, rahasia: string): boolean {
  const seharusnya = Buffer.from(tandaTangani(badan, rahasia));
  const dikirim = Buffer.from(tandaTangan ?? '');
  // timingSafeEqual melempar bila panjangnya berbeda.
  return dikirim.length === seharusnya.length && timingSafeEqual(dikirim, seharusnya);
}
