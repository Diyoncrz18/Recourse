import type * as z from 'zod';
import { bacaJson } from '@/bersama/badan';
import { GalatApi } from '@/bersama/galat';
import {
  SkemaBandingDiajukan, SkemaDaftarPelacakan, SkemaDaftarPencairan, SkemaDaftarPesanan, SkemaGalatPasar,
  SkemaJam, SkemaKlaim, SkemaKlaimDibatalkan, SkemaKlaimDisetujui, SkemaPesanan, SkemaResetToko,
  SkemaTanpaIsi, SkemaTokoBaru, buatSkemaKlaimBaru,
} from '@/bersama/tipe-pasar';
import type {
  BadanBanding, BadanKlaim, BadanToko, BarisPelacakan, BarisPencairan, Klaim, Pesanan,
} from '@/bersama/tipe-pasar';
import { alamatAplikasi, alamatPasar, kunciAdminPasar } from '@/layanan/lingkungan';

export class GalatPasar extends Error {
  constructor(
    pesan = 'PasarSim tidak menjawab dengan benar. Coba lagi.',
    public readonly status = 502,
    public readonly kode = 'PASAR_TIDAK_MENJAWAB',
  ) {
    super(pesan);
    this.name = 'GalatPasar';
  }
}

// Galat PasarSim, apa pun sebabnya, dijawab satu kode ke peramban (03-kontrak-api.md bagian F).
export function galatUntukKlien(e: unknown): unknown {
  return e instanceof GalatPasar ? new GalatApi(502, 'PASAR_TIDAK_MENJAWAB', 'PasarSim tidak menjawab. Coba lagi.') : e;
}

export interface KlienPasar {
  jam(): Promise<Date>;
  daftarPesanan(): Promise<Pesanan[]>;
  pesanan(nomor: string): Promise<Pesanan | null>;
  pelacakan(nomor: string): Promise<BarisPelacakan[]>;
  pencairan(nomorPesanan?: string): Promise<BarisPencairan[]>;
  ajukanKlaim(b: BadanKlaim): Promise<Klaim>;
  klaim(id: string): Promise<Klaim | null>;
  batalkanKlaim(id: string): Promise<Klaim>;
  terimaSebagian(id: string): Promise<Klaim>;
  ajukanBanding(id: string, b: BadanBanding): Promise<Klaim>;
}

function peminta(alamat: string, otentikasi: Record<string, string>) {
  const dasar = alamat.replace(/\/+$/, '');
  return async function minta<T>(jalur: string, opsi: RequestInit, jawaban: Record<number, z.ZodType<T>>): Promise<T> {
    try {
      // Jangan teruskan kunci ke alamat lain atau pakai ulang jawaban dari sesi sebelumnya.
      const r = await fetch(dasar + jalur, {
        ...opsi, headers: { ...otentikasi, ...(opsi.body && { 'Content-Type': 'application/json' }) },
        signal: AbortSignal.timeout(10_000), cache: 'no-store', redirect: 'error',
      });
      if (!r.ok) {
        const hasil = SkemaGalatPasar.safeParse(await bacaJson(r).catch(() => null));
        const galat = hasil.success ? hasil.data.galat : undefined;
        throw new GalatPasar(galat?.pesan, r.status, galat?.kode);
      }
      const skema = jawaban[r.status];
      if (!skema) {
        await r.body?.cancel();
        throw new GalatPasar();
      }
      const data = r.status === 204 ? undefined : await bacaJson(r);
      const hasil = skema.safeParse(data);
      if (!hasil.success) throw new GalatPasar();
      return hasil.data;
    } catch (e) {
      if (e instanceof GalatPasar) throw e;
      throw new GalatPasar();
    }
  };
}

async function atauKosong<T>(jawaban: Promise<T>): Promise<T | null> {
  try {
    return await jawaban;
  } catch (e) {
    if (e instanceof GalatPasar && e.status === 404) return null;
    throw e;
  }
}

const kirim = (badan: unknown) => ({ method: 'POST', body: JSON.stringify(badan) });
// PostgreSQL menulis UUID dengan huruf kecil meski pemanggil mengirim huruf kapital.
const uuidSama = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

const hasilKlaim = {
  '': SkemaKlaim,
  '/pembatalan': SkemaKlaimDibatalkan,
  '/penerimaan': SkemaKlaimDisetujui,
  '/banding': SkemaBandingDiajukan,
};

export function buatKlienPasar(alamatDasar: string, kunciApi: string): KlienPasar {
  const minta = peminta(alamatDasar, { Authorization: 'Bearer ' + kunciApi });
  async function mintaKlaim(id: string, tindakan: keyof typeof hasilKlaim = '', opsi: RequestInit = {}) {
    const jalur = '/klaim/' + encodeURIComponent(id) + tindakan;
    const hasil = await minta(jalur, opsi, { 200: hasilKlaim[tindakan] });
    if (!uuidSama(hasil.id, id)) throw new GalatPasar();
    return hasil;
  }

  return {
    jam: async () => new Date((await minta('/jam', {}, { 200: SkemaJam })).sekarang),
    daftarPesanan: async () => (await minta('/pesanan', {}, { 200: SkemaDaftarPesanan })).data,
    pesanan: async (nomor) => {
      const hasil = await atauKosong(minta('/pesanan/' + encodeURIComponent(nomor), {}, { 200: SkemaPesanan }));
      if (hasil && hasil.nomor !== nomor) throw new GalatPasar();
      return hasil;
    },
    pelacakan: async (nomor) => {
      const jalur = '/pesanan/' + encodeURIComponent(nomor) + '/pelacakan';
      return (await minta(jalur, {}, { 200: SkemaDaftarPelacakan })).data;
    },
    pencairan: async (nomor) => {
      const kueri = nomor ? '?nomor_pesanan=' + encodeURIComponent(nomor) : '';
      const { data } = await minta('/pencairan' + kueri, {}, { 200: SkemaDaftarPencairan });
      if (nomor && data.some((b) => b.nomor_pesanan !== nomor)) throw new GalatPasar();
      return data;
    },
    ajukanKlaim: (b) => minta('/klaim', kirim(b), { 200: SkemaKlaim, 201: buatSkemaKlaimBaru(b) }),
    klaim: (id) => atauKosong(mintaKlaim(id)),
    batalkanKlaim: (id) => mintaKlaim(id, '/pembatalan', { method: 'POST' }),
    terimaSebagian: (id) => mintaKlaim(id, '/penerimaan', { method: 'POST' }),
    ajukanBanding: (id, b) => mintaKlaim(id, '/banding', kirim(b)),
  };
}

function pemintaAdmin() {
  const kunci = kunciAdminPasar();
  if (!kunci) throw new GalatPasar();
  return peminta(alamatPasar(), { 'X-PasarSim-Admin': kunci });
}

export async function adminBuatToko(b: BadanToko) {
  const asal = new URL(alamatAplikasi()).origin;
  const toko = await pemintaAdmin()('/toko', kirim(b), { 201: SkemaTokoBaru });
  if (new URL(toko.url_panel).origin !== asal) throw new GalatPasar();
  return toko;
}

export async function adminResetToko(simTokoId: string): Promise<void> {
  const jalur = '/toko/' + encodeURIComponent(simTokoId) + '/reset';
  const hasil = await pemintaAdmin()(jalur, { method: 'POST' }, { 200: SkemaResetToko });
  if (!uuidSama(hasil.sim_toko_id, simTokoId)) throw new GalatPasar();
}

export async function adminHapusToko(simTokoId: string): Promise<void> {
  await pemintaAdmin()('/toko/' + encodeURIComponent(simTokoId), { method: 'DELETE' }, { 204: SkemaTanpaIsi });
}
