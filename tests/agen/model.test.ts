import { expect, test, vi } from 'vitest';
import * as z from 'zod';
import { alamatObrolan, buatKlienModel, GalatModel } from '@/agen/model';

const k = { url: 'http://localhost:20128', kunci: 'sk-uji' };
const jawab = (badan: unknown, status = 200) => vi.fn<typeof fetch>(async () => Response.json(badan, { status }));
const isi = { role: 'assistant', content: null, reasoning_details: [{ id: 'r1' }],
  tool_calls: [{ id: 'p1', type: 'function', function: { name: 'buat_rencana', arguments: '{"langkah":["a","b"]}' } }] };
const alat = (name: string) => ({ type: 'function' as const, function: { name, description: name, parameters: {} } });
const permintaan = { model: 'm', sistem: 's', riwayat: [{ role: 'user' as const, content: 'KASUS' }],
  alat: [alat('buat_rencana'), alat('lacak_resi')], alatDiizinkan: ['buat_rencana'] };
const kirimanDari = (ambil: ReturnType<typeof jawab>) => {
  const [url, opsi] = ambil.mock.calls[0];
  return { url, header: new Headers(opsi!.headers), redirect: opsi!.redirect, badan: JSON.parse(opsi!.body as string) };
};
const galatGiliran = (ambil: typeof fetch): Promise<GalatModel> => buatKlienModel(k, ambil).giliran(permintaan).then(
  () => { throw new Error('Giliran seharusnya gagal.'); }, (e) => e);
const pesanPanggilan = (name: string, args: string) =>
  ({ choices: [{ message: { ...isi, tool_calls: [{ id: 'p1', type: 'function', function: { name, arguments: args } }] } }] });

test.each([
  ['http://localhost:20128', 'http://localhost:20128/v1/chat/completions'],
  ['http://localhost:20128/', 'http://localhost:20128/v1/chat/completions'],
  ['https://router.contoh.id/v1/', 'https://router.contoh.id/v1/chat/completions'],
  ['https://router.contoh.id/v1/chat/completions', 'https://router.contoh.id/v1/chat/completions'],
  ['https://contoh.id/v1beta/openai', 'https://contoh.id/v1beta/openai/chat/completions'],
])('alamat %s menjadi %s', (masuk, keluar) => expect(alamatObrolan(masuk)).toBe(keluar));

test('alamat tanpa http:// atau https:// ditolak saat klien dibuat', () => {
  expect(() => buatKlienModel({ ...k, url: 'localhost:20128/v1' })).toThrow('LLM_URL harus diawali http:// atau https://.');
});

test('spasi dan baris baru di ujung alamat dan kunci dibuang', async () => {
  const ambil = jawab({ error: { message: 'Kunci sk-uji salah.' } }, 401);
  const galat = await buatKlienModel({ url: ' http://localhost:20128/v1 ', kunci: 'sk-uji\n' }, ambil).giliran(permintaan).catch((e) => e);
  expect(kirimanDari(ambil).url).toBe('http://localhost:20128/v1/chat/completions');
  expect(galat.cause).not.toContain('sk-uji');
});

test('permintaan giliran: hanya alat yang diizinkan, wajib memanggil alat, tanpa stream dan tanpa penghemat token', async () => {
  const ambil = jawab({ choices: [{ message: isi }] });
  await buatKlienModel(k, ambil).giliran(permintaan);
  const { url, header, redirect, badan } = kirimanDari(ambil);
  expect(redirect).toBe('manual');
  expect(url).toBe('http://localhost:20128/v1/chat/completions');
  expect(header.get('authorization')).toBe('Bearer sk-uji');
  expect(header.get('x-9router-token-saver')).toBe('off');
  expect(badan).toEqual({ model: 'm', stream: false, tool_choice: 'required', tools: [alat('buat_rencana')],
    messages: [{ role: 'system', content: 's' }, { role: 'user', content: 'KASUS' }] });
});

test('giliran mengembalikan pesan asisten utuh, daftar pemanggilan, dan jumlah token', async () => {
  const ambil = jawab({ choices: [{ message: isi }], usage: { prompt_tokens: 10, completion_tokens: 5 } });
  const h = await buatKlienModel(k, ambil).giliran(permintaan);
  expect(h.isi).toEqual(isi);
  expect(h.panggilan).toEqual([{ id: 'p1', nama: 'buat_rencana', argumen: { langkah: ['a', 'b'] } }]);
  expect(h.meta).toMatchObject({ model: 'm', token_masuk: 10, token_keluar: 5 });
});

test('jumlah token null tidak menggagalkan jawaban yang sah', async () => {
  const ambil = jawab({ choices: [{ message: isi }], usage: { prompt_tokens: null, completion_tokens: null } });
  const h = await buatKlienModel(k, ambil).giliran(permintaan);
  expect(h.panggilan).toHaveLength(1);
  expect(h.meta.token_masuk).toBeUndefined();
});

test('pemanggilan tanpa id dan tanpa argumen dilengkapi, sama di pesan dan di daftar pemanggilan', async () => {
  const tanpaId = { ...isi, tool_calls: [{ type: 'function', function: { name: 'buat_rencana', arguments: '' } }] };
  const h = await buatKlienModel(k, jawab({ choices: [{ message: tanpaId }] })).giliran(permintaan);
  expect(h.panggilan).toEqual([{ id: expect.stringMatching(/.+/), nama: 'buat_rencana', argumen: {} }]);
  expect(h.isi.tool_calls![0]).toMatchObject({ id: h.panggilan[0].id, function: { name: 'buat_rencana', arguments: '{}' } });
});

test.each([
  ['teks tanpa pemanggilan alat', { choices: [{ message: { role: 'assistant', content: 'halo' } }] }],
  ['alat yang tidak diizinkan', pesanPanggilan('lacak_resi', '{}')],
  ['argumen yang terpotong', pesanPanggilan('buat_rencana', '{"a":')],
  ['tanpa choices', { error: { message: 'x' } }],
])('jawaban 200 berisi %s menjadi galat 502 yang bisa dicoba lagi', async (_, badan) => {
  const galat = await galatGiliran(jawab(badan));
  expect(galat).toBeInstanceOf(GalatModel);
  expect([galat.status, galat.bisaDicobaLagi]).toEqual([502, true]);
});

test('jawaban 200 berisi HTML menjadi galat 502', async () => {
  const galat = await galatGiliran(async () => new Response('<html>tunnel mati</html>'));
  expect(galat).toBeInstanceOf(GalatModel);
  expect(galat.status).toBe(502);
});

test.each([[408, true], [429, true], [503, true], [308, false], [400, false], [401, false], [402, false], [403, false], [404, false]])(
  'status %i bisa dicoba lagi: %s', async (status, bisa) => {
    const galat = await galatGiliran(jawab({ error: { message: 'x' } }, status));
    expect(galat).toBeInstanceOf(GalatModel);
    expect([galat.status, galat.bisaDicobaLagi]).toEqual([status, bisa]);
  });

test('jaringan putus menjadi galat 503 yang bisa dicoba lagi dan menyebut sebabnya', async () => {
  const galat = await galatGiliran(async () => { throw new TypeError('fetch failed', { cause: { code: 'ECONNREFUSED' } }); });
  expect(galat).toBeInstanceOf(GalatModel);
  expect([galat.status, galat.bisaDicobaLagi]).toEqual([503, true]);
  expect(galat.cause).toContain('ECONNREFUSED');
});

test('jawaban 200 yang berisi galat tetap menampilkan pesan servernya', async () => {
  const galat = await galatGiliran(jawab({ error: { message: 'No active credentials' } }));
  expect(galat.cause).toContain('No active credentials');
});

test('kunci tidak muncul di galat walau server atau fetch mengulangnya, dan isi jawaban dipotong', async () => {
  const ditolak = await galatGiliran(jawab({ error: { message: 'Kunci sk-uji salah. ' + 'x'.repeat(500) } }, 401));
  expect(ditolak.cause).toContain('salah');
  expect((ditolak.cause as string).length).toBeLessThanOrEqual(300);
  const putus = await galatGiliran(async () => { throw new TypeError('Header "Bearer sk-uji" tidak sah.'); });
  expect(putus.cause).toContain('tidak sah');
  for (const g of [ditolak, putus]) expect(`${g.message} ${g.cause}`).not.toContain('sk-uji');
});

const skema = z.object({ meragukan: z.boolean() });
const terstruktur = (ambil: typeof fetch) => buatKlienModel(k, ambil).terstruktur({
  model: 'm', sistem: 's', bagian: [{ type: 'text', text: 'Apakah label terlihat?' }], skema });
const jawabTeks = (content: string | null) => jawab({ choices: [{ message: { role: 'assistant', content } }] });

test.each(['{"meragukan":true}', '```json\n{"meragukan":true}\n```'])('terstruktur menerima %j', async (teks) => {
  expect(await terstruktur(jawabTeks(teks))).toEqual({ meragukan: true });
});

test.each(['{"meragukan":"ya"}', '{"meragukan":', null])('terstruktur menolak %j dengan galat 502', async (teks) => {
  const galat = await terstruktur(jawabTeks(teks)).catch((e) => e);
  expect(galat).toBeInstanceOf(GalatModel);
  expect(galat.status).toBe(502);
});

test('terstruktur mengirim skema di response_format dan di prompt sistem', async () => {
  const ambil = jawabTeks('{"meragukan":true}');
  await terstruktur(ambil);
  const { badan } = kirimanDari(ambil);
  expect(badan.response_format.type).toBe('json_schema');
  expect(badan.response_format.json_schema.schema.properties).toEqual({ meragukan: { type: 'boolean' } });
  expect(badan.messages[0]).toEqual({ role: 'system', content: expect.stringContaining('"meragukan"') });
  expect(badan.messages[1]).toEqual({ role: 'user', content: [{ type: 'text', text: 'Apakah label terlihat?' }] });
});
