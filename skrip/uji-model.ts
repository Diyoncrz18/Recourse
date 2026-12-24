// Uji kandidat model sungguhan lewat 9router (rencana 9router Task 3 dan 5). Hasilnya disalin ke docs/recourse/hasil-uji-model.md.
// Jalankan: npx tsx --env-file=.env.local skrip/uji-model.ts [model ...]
// Tanpa argumen, kandidatnya LLM_MODEL dan LLM_MODEL_CADANGAN yang terisi.
import { existsSync, readFileSync } from 'node:fs';
import * as z from 'zod';
import { buatKlienModel, GalatModel } from '@/agen/model';
import type { DeklarasiAlat, Pesan, PesanAsisten } from '@/bersama/pesan-model';

const ULANG = 5;
const FOTO = 'public/contoh/paket-1.jpg';

type Catatan = { percobaan: string; model: string; hasil: 'lulus' | 'gagal' | 'kena_batas'; galat: string };
type Pemakaian = { jenis: 'giliran' | 'terstruktur'; model: string; masuk?: number; keluar?: number; durasi: number };
const catatan: Catatan[] = [];
const pemakaian: Pemakaian[] = [];

const alat = (name: string, description: string, skema: z.ZodType): DeklarasiAlat =>
  ({ type: 'function', function: { name, description, parameters: z.toJSONSchema(skema) } });
const ALAT = [
  alat('buat_rencana', 'Tulis rencana langkah penanganan kasus. Panggil ini paling dulu.', z.object({ langkah: z.array(z.string()).min(2) })),
  alat('lacak_resi', 'Baca riwayat pelacakan satu pesanan.', z.object({ nomor_pesanan: z.string() })),
];
const SISTEM = 'Kamu agen yang mengurus klaim paket hilang. Buat rencana dulu, lalu lacak resinya.';
const PENGANTAR: Pesan = { role: 'user', content: 'Pesanan A1100 tidak bergerak sejak 14 hari lalu. Tangani kasusnya.' };

const SkemaFoto = z.object({ jawaban: z.string(), meragukan: z.boolean(), alasan_ragu: z.string().nullable() });

// 04-spesifikasi-agen.md bagian 8.3, dipersingkat pada aturan yang diuji kalimat nomor 1.
const SkemaMandat = z.object({
  bisa_dipetakan: z.boolean(), penjelasan: z.string(),
  jenis_kasus: z.array(z.enum(['paket_hilang', 'retur'])),
  aksi_agen: z.enum(['ajukan_klaim', 'terima_kompensasi_sebagian', 'tutup_kasus_tanpa_hasil']).nullable(),
  keputusan: z.enum(['jalankan_sendiri', 'wajib_izin', 'abaikan']).nullable(),
  nilai_min: z.int().nullable(), nilai_maks: z.int().nullable(), persen_min: z.int().nullable(),
});
const SISTEM_MANDAT = `Ubah satu kalimat aturan dari pemilik toko menjadi bentuk terstruktur.
Semua batas bersifat inklusif: "di bawah X" berarti nilai_maks = X - 1, "di atas X" berarti nilai_min = X + 1.
"ribu" berarti dikali 1.000. Jangan menebak angka. Jangan menambah syarat yang tidak ditulis pemilik.`;

function wajibDiisi(nama: string) {
  const nilai = process.env[nama];
  if (!nilai) throw new Error(`${nama} belum diisi di .env.local.`);
  return nilai;
}

// Dibungkus supaya token dan lama tiap panggilan tercatat, juga yang terstruktur.
const ambilTercatat: typeof fetch = async (alamat, opsi) => {
  const mulai = performance.now();
  const r = await fetch(alamat, opsi);
  const jawaban = await r.clone().json().catch(() => null);
  if (r.ok) {
    const { model, tools } = JSON.parse(String(opsi?.body));
    pemakaian.push({ jenis: tools ? 'giliran' : 'terstruktur', model, masuk: jawaban?.usage?.prompt_tokens,
      keluar: jawaban?.usage?.completion_tokens, durasi: performance.now() - mulai });
  }
  return r;
};

async function catat(percobaan: string, model: string, jalankan: () => Promise<boolean>) {
  try {
    const lulus = await jalankan();
    catatan.push({ percobaan, model, hasil: lulus ? 'lulus' : 'gagal', galat: lulus ? '' : 'jawaban tidak sesuai harapan' });
  } catch (e) {
    if (!(e instanceof GalatModel)) throw e;
    // Batas permintaan adalah soal kuota penyedia, bukan kemampuan model.
    if (e.status === 429) catatan.push({ percobaan, model, hasil: 'kena_batas', galat: '' });
    else catatan.push({ percobaan, model, hasil: 'gagal', galat: `${e.message} ${e.cause ?? ''}`.replace(/\s+/g, ' ').trim().slice(0, 160) });
  }
}

const denganJawaban = (isi: PesanAsisten): Pesan[] => [PENGANTAR, isi,
  ...(isi.tool_calls ?? []).map((p) => ({ role: 'tool' as const, tool_call_id: p.id, content: '{"ok":true}' }))];

async function utama() {
  const klien = buatKlienModel({ url: wajibDiisi('LLM_URL'), kunci: wajibDiisi('LLM_API_KEY') }, ambilTercatat);
  const dariEnv = [process.env.LLM_MODEL, process.env.LLM_MODEL_CADANGAN].filter((m): m is string => Boolean(m));
  const kandidat = process.argv.length > 2 ? process.argv.slice(2) : dariEnv;
  if (kandidat.length === 0) wajibDiisi('LLM_MODEL');
  const foto = existsSync(FOTO) ? readFileSync(FOTO).toString('base64') : null;
  if (!foto) console.warn(`${FOTO} belum ada, jadi percobaan 2 dilewati.`);

  // Klien menolak jawaban tanpa pemanggilan dan alat di luar daftar, jadi giliran yang tidak melempar berarti lulus.
  const giliran = (model: string, riwayat: Pesan[]) =>
    klien.giliran({ model, sistem: SISTEM, riwayat, alat: ALAT, alatDiizinkan: ['buat_rencana', 'lacak_resi'] });
  const giliranPertama = new Map<string, PesanAsisten>();

  // Kandidat berjalan bersamaan, sedangkan ulangannya berurutan supaya tidak cepat kena batas per menit.
  await Promise.all(kandidat.map(async (model) => {
    for (let i = 0; i < ULANG; i++) {
      await catat('1 pemanggilan fungsi', model, async () => {
        const { isi } = await giliran(model, [PENGANTAR]);
        giliranPertama.set(model, isi);
        await giliran(model, denganJawaban(isi));
        return true;
      });
      if (foto) await catat('2 foto', model, async () => {
        await klien.terstruktur({ model, sistem: 'Periksa foto paket.', skema: SkemaFoto, bagian: [
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${foto}` } }, { type: 'text', text: 'Apakah label resi terlihat?' }] });
        return true;
      });
      await catat('3 mandat', model, async () => {
        const h = await klien.terstruktur({ model, sistem: SISTEM_MANDAT, skema: SkemaMandat,
          bagian: [{ type: 'text', text: 'Klaim paket hilang di bawah 150 ribu langsung ajukan saja' }] });
        return h.nilai_maks === 149_999 && h.keputusan === 'jalankan_sendiri';
      });
    }
  }));

  // Hanya jalan bila kandidatnya dua atau lebih: riwayat buatan satu model dilanjutkan model lain.
  await Promise.all(kandidat.map(async (cadangan) => {
    for (const asal of kandidat.filter((m) => m !== cadangan)) {
      const isi = giliranPertama.get(asal);
      if (!isi) continue;
      for (let i = 0; i < ULANG; i++) {
        await catat(`4 riwayat ${asal}`, cadangan, async () => { await giliran(cadangan, denganJawaban(isi)); return true; });
      }
    }
  }));

  const kelompok = Map.groupBy(catatan, (c) => `${c.percobaan} | ${c.model}`);
  console.table([...kelompok].sort(([a], [b]) => a.localeCompare(b)).map(([nama, baris]) => {
    const jumlah = (hasil: Catatan['hasil']) => baris.filter((b) => b.hasil === hasil).length;
    return {
      percobaan: nama, lulus: `${jumlah('lulus')} dari ${jumlah('lulus') + jumlah('gagal')}`, kena_batas: jumlah('kena_batas'),
      galat: [...new Set(baris.map((b) => b.galat).filter(Boolean))].join('; '),
    };
  }));
  // NaN berarti penyedianya tidak melaporkan pemakaian token.
  const rata = (angka: (number | undefined)[]) => {
    const ada = angka.filter((a) => a != null);
    return Math.round(ada.reduce((a, b) => a + b, 0) / ada.length);
  };
  console.table([...Map.groupBy(pemakaian, (p) => `${p.jenis} | ${p.model}`)].map(([nama, p]) => ({
    nama, panggilan: p.length, rata_token_masuk: rata(p.map((x) => x.masuk)),
    rata_token_keluar: rata(p.map((x) => x.keluar)), rata_durasi_ms: rata(p.map((x) => x.durasi)),
  })));
}

utama().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
