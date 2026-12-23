import * as z from 'zod';
import { PERINTAH_JSON } from '@/agen/prompt';
import { bacaArgumen } from '@/bersama/pesan-model';
import type { BagianPesan, DeklarasiAlat, Pesan, PesanAsisten } from '@/bersama/pesan-model';
import type { MetaLangkah } from '@/db/tipe';

// 04-spesifikasi-agen.md bagian 11
export interface KlienModel {
  giliran(p: { model: string; sistem: string; riwayat: Pesan[]; alat: DeklarasiAlat[]; alatDiizinkan: string[] }):
    Promise<{ isi: PesanAsisten; panggilan: { id: string; nama: string; argumen: unknown }[]; meta: MetaLangkah }>;
  terstruktur<T>(p: { model: string; sistem: string; bagian: BagianPesan[]; skema: z.ZodType<T> }): Promise<T>;
}
export type KonfigurasiModel = { url: string; kunci: string };

const BATAS_WAKTU_MS = 45_000;

export class GalatModel extends Error {
  readonly bisaDicobaLagi: boolean;
  constructor(readonly status: number, pesan: string, opsi?: ErrorOptions) {
    super(pesan, opsi);
    this.name = 'GalatModel';
    this.bisaDicobaLagi = status === 408 || status === 429 || status >= 500;
  }
}

// Kolom lain di pesan asisten, misalnya reasoning_details, ikut disimpan karena bisa diminta kembali oleh penyedianya.
const SkemaJawaban = z.object({
  choices: z.array(z.object({
    message: z.looseObject({
      content: z.string().nullish(),
      tool_calls: z.array(z.looseObject({
        id: z.string().nullish(),
        function: z.looseObject({ name: z.string(), arguments: z.string() }),
      })).nullish(),
    }),
  })).min(1),
  usage: z.object({ prompt_tokens: z.number().nullish(), completion_tokens: z.number().nullish() }).nullish(),
});

export function alamatObrolan(url: string): string {
  // new URL menerima 'localhost:20128/v1' dan membaca 'localhost:' sebagai skema.
  if (!/^https?:\/\//i.test(url)) throw new Error('LLM_URL harus diawali http:// atau https://.');
  const dasar = url.replace(/\/+$/, '').replace(/\/chat\/completions$/, '');
  return dasar + (new URL(dasar).pathname === '/' ? '/v1' : '') + '/chat/completions';
}

// Jawaban yang terpotong dianggap gangguan di sisi model, jadi bisa dicoba lagi.
function bacaUtuh(teks: string, baca: (teks: string) => unknown = JSON.parse): unknown {
  try {
    return baca(teks);
  } catch (e) {
    throw new GalatModel(502, 'Jawaban model bukan JSON yang utuh.', { cause: e });
  }
}

export function buatKlienModel(konfigurasi: KonfigurasiModel, ambil: typeof fetch = fetch): KlienModel {
  // Nilai yang ditempel ke Vercel bisa membawa spasi atau baris baru di ujungnya.
  const alamat = alamatObrolan(konfigurasi.url.trim());
  const kunci = konfigurasi.kunci.trim();
  // Server dan fetch bisa mengulang header permintaan di pesan galatnya.
  const potonganAman = (teks: string) => teks.replaceAll(kunci, '[kunci]').slice(0, 300);

  async function minta(badan: Record<string, unknown>) {
    let r: Response;
    let teks: string;
    try {
      r = await ambil(alamat, {
        method: 'POST',
        headers: {
          Accept: 'application/json', 'Content-Type': 'application/json', Authorization: `Bearer ${kunci}`,
          // Penghemat token 9router memadatkan jawaban alat, padahal agen butuh isinya utuh.
          'X-9Router-Token-Saver': 'off',
        },
        // 9router menganggap stream menyala bila tidak ditulis.
        body: JSON.stringify({ ...badan, stream: false }),
        // redirect 'manual' supaya kunci tidak terkirim ke alamat lain. Dengan 'error', Node 24 bisa mengabaikan
        // batas waktu saat jawabannya macet di tengah.
        signal: AbortSignal.timeout(BATAS_WAKTU_MS), cache: 'no-store', redirect: 'manual',
      });
      teks = await r.text();
    } catch (e) {
      // Pesan fetch selalu 'fetch failed'. Sebabnya, misalnya ECONNREFUSED, ada di cause.code.
      const sebab = (e as { cause?: { code?: string } }).cause?.code ?? '';
      throw new GalatModel(503, 'Model tidak bisa dihubungi.', { cause: potonganAman(`${e} ${sebab}`) });
    }
    if (!r.ok) throw new GalatModel(r.status, `Model gagal menjawab (status ${r.status}).`, { cause: potonganAman(teks) });
    const hasil = SkemaJawaban.safeParse(bacaUtuh(teks));
    if (!hasil.success) throw new GalatModel(502, 'Jawaban model tidak berformat OpenAI.', { cause: potonganAman(teks) });
    return { pesan: hasil.data.choices[0].message, pakai: hasil.data.usage };
  }

  return {
    async giliran({ model, sistem, riwayat, alat, alatDiizinkan }) {
      const mulai = performance.now();
      const { pesan, pakai } = await minta({
        model,
        messages: [{ role: 'system', content: sistem }, ...riwayat],
        tools: alat.filter((a) => alatDiizinkan.includes(a.function.name)),
        tool_choice: 'required',
      });
      // Id yang kosong diisi, karena jawaban alat dipasangkan ke pemanggilannya lewat id. Argumen yang kosong
      // menjadi '{}', karena 9router meneruskannya ke Claude sebagai teks kosong, padahal Claude meminta objek.
      const pemanggilan = (pesan.tool_calls ?? []).map((p) => ({
        ...p, id: p.id || crypto.randomUUID(), type: 'function' as const,
        function: { ...p.function, arguments: p.function.arguments || '{}' },
      }));
      // tool_choice tidak diteruskan ke semua penyedia, jadi hasilnya diperiksa di sini.
      if (pemanggilan.length === 0) throw new GalatModel(502, 'Model tidak memanggil alat apa pun.');
      if (pemanggilan.some((p) => !alatDiizinkan.includes(p.function.name))) {
        throw new GalatModel(502, 'Model memanggil alat yang tidak diizinkan.');
      }
      return {
        isi: { ...pesan, role: 'assistant', tool_calls: pemanggilan },
        panggilan: pemanggilan.map((p) => ({
          id: p.id, nama: p.function.name, argumen: bacaUtuh(p.function.arguments, bacaArgumen),
        })),
        meta: {
          model, token_masuk: pakai?.prompt_tokens ?? undefined, token_keluar: pakai?.completion_tokens ?? undefined,
          durasi_ms: Math.round(performance.now() - mulai),
        },
      };
    },

    async terstruktur({ model, sistem, bagian, skema }) {
      const schema = z.toJSONSchema(skema);
      const { pesan } = await minta({
        model,
        messages: [
          // response_format tidak diteruskan ke semua penyedia, jadi skemanya ditulis juga di prompt.
          { role: 'system', content: `${sistem}\n\n${PERINTAH_JSON}\n${JSON.stringify(schema)}` },
          { role: 'user', content: bagian },
        ],
        response_format: { type: 'json_schema', json_schema: { name: 'jawaban', schema } },
      });
      // Sebagian model membungkus JSON dengan pagar ```json walau diminta tanpa teks lain.
      const teks = (pesan.content ?? '').trim().replace(/^```(?:json)?|```$/g, '');
      const hasil = skema.safeParse(bacaUtuh(teks));
      if (!hasil.success) throw new GalatModel(502, 'Jawaban model tidak sesuai skema.', { cause: hasil.error });
      return hasil.data;
    },
  };
}
