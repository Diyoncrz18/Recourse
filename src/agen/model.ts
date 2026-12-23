import { FunctionCallingConfigMode, GoogleGenAI } from '@google/genai';
import type { Content, FunctionDeclaration, GenerateContentParameters, GenerateContentResponse, Part } from '@google/genai';
import * as z from 'zod';
import type { MetaLangkah } from '@/db/tipe';

// 04-spesifikasi-agen.md bagian 11
export interface KlienModel {
  giliran(p: { model: string; sistem: string; riwayat: Content[]; alat: FunctionDeclaration[]; alatDiizinkan: string[] }):
    Promise<{ isi: Content; panggilan: { id: string | null; nama: string; argumen: unknown }[]; meta: MetaLangkah }>;
  terstruktur<T>(p: { model: string; sistem: string; bagian: Part[]; skema: z.ZodType<T> }): Promise<T>;
}
export type SdkMinimal = { models: { generateContent(p: unknown): Promise<unknown> } };

const BATAS_WAKTU_MS = 45_000;

export class GalatModel extends Error {
  readonly bisaDicobaLagi: boolean;
  constructor(readonly status: number, pesan: string, opsi?: ErrorOptions) {
    super(pesan, opsi);
    this.name = 'GalatModel';
    this.bisaDicobaLagi = status === 408 || status === 429 || status >= 500;
  }
}

// Jaringan putus dan batas waktu tidak membawa status HTTP, jadi dianggap layanan tidak tersedia.
function jadiGalatModel(e: unknown): GalatModel {
  const status = e instanceof Error && 'status' in e && typeof e.status === 'number' ? e.status : 503;
  return new GalatModel(status, `Model gagal menjawab (status ${status}).`, { cause: e });
}

function bacaJson(teks: string | undefined): unknown {
  try {
    return JSON.parse(teks ?? '');
  } catch (e) {
    throw new GalatModel(502, 'Jawaban model bukan JSON yang utuh.', { cause: e });
  }
}

export function klienDariSdk(ai: SdkMinimal): KlienModel {
  const minta = async (p: GenerateContentParameters) => {
    try {
      return await ai.models.generateContent(p) as GenerateContentResponse;
    } catch (e) {
      throw jadiGalatModel(e);
    }
  };

  return {
    async giliran({ model, sistem, riwayat, alat, alatDiizinkan }) {
      const mulai = performance.now();
      const jawaban = await minta({
        model,
        contents: riwayat,
        config: {
          systemInstruction: sistem,
          tools: [{ functionDeclarations: alat }],
          toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY, allowedFunctionNames: alatDiizinkan } },
        },
      });
      const isi = jawaban.candidates?.[0]?.content;
      const panggilan = (isi?.parts ?? [])
        .flatMap((b) => (b.functionCall ? [b.functionCall] : []))
        .map((f) => ({ id: f.id ?? null, nama: f.name ?? '', argumen: f.args }));
      if (!isi || panggilan.length === 0) throw new GalatModel(502, 'Model tidak memanggil alat apa pun.');

      const pakai = jawaban.usageMetadata;
      return {
        isi,
        panggilan,
        meta: {
          model,
          token_masuk: pakai?.promptTokenCount,
          // Token pikiran ditagih sebagai token keluar.
          token_keluar: pakai && (pakai.candidatesTokenCount ?? 0) + (pakai.thoughtsTokenCount ?? 0),
          durasi_ms: Math.round(performance.now() - mulai),
        },
      };
    },

    async terstruktur({ model, sistem, bagian, skema }) {
      const jawaban = await minta({
        model,
        contents: [{ role: 'user', parts: bagian }],
        config: {
          systemInstruction: sistem,
          responseMimeType: 'application/json',
          responseJsonSchema: z.toJSONSchema(skema),
        },
      });
      const hasil = skema.safeParse(bacaJson(jawaban.text));
      if (!hasil.success) throw new GalatModel(502, 'Jawaban model tidak sesuai skema.', { cause: hasil.error });
      return hasil.data;
    },
  };
}

export function buatKlienModel(kunciApi: string): KlienModel {
  return klienDariSdk(new GoogleGenAI({ apiKey: kunciApi, httpOptions: { timeout: BATAS_WAKTU_MS } }));
}
