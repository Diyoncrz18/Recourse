import { expect, test, vi } from 'vitest';
import * as z from 'zod';
import { GalatModel, klienDariSdk } from '@/agen/model';

const sdk = (jawaban: unknown) => ({ models: { generateContent: vi.fn().mockResolvedValue(jawaban) } });
const sdkGagal = (galat: unknown) => ({ models: { generateContent: vi.fn().mockRejectedValue(galat) } });
const isi = { role: 'model', parts: [
  { functionCall: { id: 'p1', name: 'buat_rencana', args: { langkah: ['a', 'b'] } }, thoughtSignature: 'ttd' }] };
const permintaan = { model: 'm', sistem: 's', riwayat: [], alat: [], alatDiizinkan: ['buat_rencana'] };

test('giliran mengembalikan Content utuh dan daftar pemanggilan', async () => {
  const k = klienDariSdk(sdk({ candidates: [{ content: isi }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 5 } }));
  const h = await k.giliran(permintaan);
  expect(h.isi).toEqual(isi);
  expect(h.panggilan).toEqual([{ id: 'p1', nama: 'buat_rencana', argumen: { langkah: ['a', 'b'] } }]);
  expect(h.meta).toMatchObject({ model: 'm', token_masuk: 10, token_keluar: 5 });
});

test('token pikiran ikut dihitung sebagai token keluar', async () => {
  const usageMetadata = { promptTokenCount: 10, candidatesTokenCount: 5, thoughtsTokenCount: 7 };
  const h = await klienDariSdk(sdk({ candidates: [{ content: isi }], usageMetadata })).giliran(permintaan);
  expect(h.meta.token_keluar).toBe(12);
});

test('permintaan memakai mode ANY dan daftar alat yang diizinkan', async () => {
  const s = sdk({ candidates: [{ content: isi }] });
  await klienDariSdk(s).giliran(permintaan);
  const kirim = s.models.generateContent.mock.calls[0][0] as { model: string; config: { toolConfig: unknown; systemInstruction: string } };
  expect(kirim.model).toBe('m');
  expect(kirim.config.systemInstruction).toBe('s');
  expect(kirim.config.toolConfig).toEqual({ functionCallingConfig: { mode: 'ANY', allowedFunctionNames: ['buat_rencana'] } });
});

test('jawaban tanpa pemanggilan alat menjadi galat yang bisa dicoba lagi', async () => {
  const k = klienDariSdk(sdk({ candidates: [{ content: { role: 'model', parts: [{ text: 'halo' }] } }] }));
  await expect(k.giliran(permintaan)).rejects.toMatchObject({ bisaDicobaLagi: true });
});

test.each([[408, true], [429, true], [503, true], [400, false], [402, false], [403, false]])(
  'status %i bisa dicoba lagi: %s', async (status, bisa) => {
    const galat = await klienDariSdk(sdkGagal(Object.assign(new Error('x'), { status }))).giliran(permintaan).catch((e) => e);
    expect(galat).toBeInstanceOf(GalatModel);
    expect([galat.status, galat.bisaDicobaLagi]).toEqual([status, bisa]);
  });

test('jaringan putus atau batas waktu tanpa status HTTP bisa dicoba lagi', async () => {
  const galat = await klienDariSdk(sdkGagal(new Error('fetch failed'))).giliran(permintaan).catch((e) => e);
  expect(galat).toBeInstanceOf(GalatModel);
  expect([galat.status, galat.bisaDicobaLagi]).toEqual([503, true]);
});

test('terstruktur mem-parse teks JSON dengan skema, dan melempar bila tidak cocok', async () => {
  const skema = z.object({ meragukan: z.boolean() });
  const baik = klienDariSdk(sdk({ text: '{"meragukan":true}' }));
  expect(await baik.terstruktur({ model: 'm', sistem: 's', bagian: [], skema })).toEqual({ meragukan: true });
  const buruk = klienDariSdk(sdk({ text: '{"meragukan":"ya"}' }));
  await expect(buruk.terstruktur({ model: 'm', sistem: 's', bagian: [], skema })).rejects.toBeInstanceOf(GalatModel);
});

test.each(['{"meragukan":', undefined])('terstruktur melempar GalatModel untuk teks %s', async (text) => {
  const k = klienDariSdk(sdk({ text }));
  await expect(k.terstruktur({ model: 'm', sistem: 's', bagian: [], skema: z.object({ meragukan: z.boolean() }) }))
    .rejects.toBeInstanceOf(GalatModel);
});
