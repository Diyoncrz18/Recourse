import { HARI_MS, JAM_MS } from '@/bersama/aturan';
import type { JasaKirim } from '@/bersama/nilai';

const NAMA_JASA_KIRIM: Record<JasaKirim, string> = {
  bluebird: 'Bluebird', grab_sameday: 'GrabExpress Sameday', jnt: 'J&T', jnt_cargo: 'J&T Cargo', sicepat: 'SiCepat',
  anteraja: 'AnterAja', gosend: 'GoSend', spx: 'SPX', jne: 'JNE', ninja: 'Ninja Xpress', indopaket: 'Indopaket',
  id_express: 'ID Express', sentral_cargo: 'Sentral Cargo', pos_aja: 'Pos Aja',
};

export function rupiah(n: number): string {
  return 'Rp' + n.toLocaleString('id-ID');
}

export function namaJasaKirim(kode: string): string {
  return (NAMA_JASA_KIRIM as Record<string, string>)[kode] ?? kode;
}

// Dibulatkan ke bawah supaya sisa waktu tidak pernah dilebihkan.
export function sisaWaktu(dari: Date, sampai: Date): string {
  const sisa = sampai.getTime() - dari.getTime();
  if (sisa < 0) return 'lewat';
  return sisa >= 2 * HARI_MS ? `sisa ${Math.floor(sisa / HARI_MS)} hari` : `sisa ${Math.floor(sisa / JAM_MS)} jam`;
}

export function tanggalPendek(w: Date): string {
  return w.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short' });
}

export function hariTanggal(w: Date): string {
  return w.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'short' });
}

export function waktuWib(w: Date): string {
  const zona = { timeZone: 'Asia/Jakarta' } as const;
  const tanggal = w.toLocaleDateString('id-ID', { ...zona, day: 'numeric', month: 'long', year: 'numeric' });
  return `${tanggal}, ${w.toLocaleTimeString('id-ID', { ...zona, hour: '2-digit', minute: '2-digit' })} WIB`;
}
