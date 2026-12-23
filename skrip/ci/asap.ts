// Uji asap: memanggil endpoint aplikasi yang sedang jalan. npx tsx skrip/ci/asap.ts <alamat dasar>
// Rencana CI/CD ketat Task 3. Dipakai job uji-asap (build di atas PostgreSQL) dan asap-produksi (hanya KASUS_BACA).
import { randomUUID } from 'node:crypto';
import { tandaTangani } from '@/bersama/tanda-tangan';

export type KasusAsap = { nama: string; jalankan: (dasar: string) => Promise<void> };

// Batas waktu supaya server yang diam berujung GAGAL, bukan menggantung sampai job habis waktu.
const ambil = (dasar: string, jalur: string, init?: RequestInit) =>
  fetch(new URL(jalur, dasar), { ...init, signal: AbortSignal.timeout(10_000) });

// Aman untuk produksi: hanya membaca.
export const KASUS_BACA: KasusAsap[] = [
  {
    nama: 'GET /api/kesehatan menjawab 200 { ok: true, db: true }',
    jalankan: async (dasar) => {
      const jawaban = await ambil(dasar, '/api/kesehatan');
      const badan = await jawaban.text();
      if (jawaban.status !== 200) throw new Error(`status ${jawaban.status}, badan ${badan}`);
      const isi = JSON.parse(badan);
      if (isi.ok !== true || isi.db !== true) throw new Error(`badan ${badan}`);
    },
  },
  {
    nama: 'GET / menjawab 200',
    jalankan: async (dasar) => {
      const jawaban = await ambil(dasar, '/');
      if (jawaban.status !== 200) throw new Error(`status ${jawaban.status}`);
    },
  },
];

// Membaca jawaban JSON dan memastikan statusnya, supaya galatnya memuat badan yang diterima.
async function json(jawaban: Response, status: number): Promise<Record<string, unknown>> {
  const badan = await jawaban.text();
  if (jawaban.status !== status) throw new Error(`status ${jawaban.status}, seharusnya ${status}, badan ${badan}`);
  return JSON.parse(badan);
}

// Butuh PASARSIM_ADMIN_KEY dan WEBHOOK_SECRET yang sama dengan server.
// Membuat toko simulasi lalu menghapusnya. Angkanya dari 02-model-data.md bagian 6.
export const KASUS_PASARSIM: KasusAsap[] = [
  {
    nama: 'PasarSim: buat, baca, hapus toko simulasi',
    jalankan: async (dasar) => {
      const admin = { 'X-PasarSim-Admin': process.env.PASARSIM_ADMIN_KEY ?? '' };
      const toko = await json(await ambil(dasar, '/sim/api/v1/toko', {
        method: 'POST',
        headers: { ...admin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama: 'Toko uji asap', url_webhook: 'http://localhost:3000/api/webhook/pasarsim' }),
      }), 201);
      const kunci = String(toko.kunci_api);
      if (!/^ps_[0-9a-f]{48}$/.test(kunci)) throw new Error(`kunci_api tidak berbentuk ps_ + 48 heks: ${kunci}`);
      const seller = { Authorization: `Bearer ${kunci}` };
      const baca = (jalur: string, status = 200) => ambil(dasar, jalur, { headers: seller }).then((j) => json(j, status));

      const jam = await baca('/sim/api/v1/jam');
      if (new Date(String(jam.sekarang)).getTime() !== new Date('2026-12-01T09:00:00+07:00').getTime()) {
        throw new Error(`jam ${jam.sekarang}, seharusnya T0 2026-12-01T09:00:00+07:00`);
      }
      const pesanan = (await baca('/sim/api/v1/pesanan')).data as unknown[];
      if (pesanan.length !== 150) throw new Error(`${pesanan.length} pesanan, seharusnya 150`);
      const kode = ((await baca('/sim/api/v1/pesanan/A1128/pelacakan')).data as { kode: string }[]).map((b) => b.kode);
      for (const k of ['dijemput', 'transit', 'tiba_di_gudang']) {
        if (!kode.includes(k)) throw new Error(`pelacakan A1128 tanpa kode ${k}: ${kode.join(', ')}`);
      }
      const cair = (await baca('/sim/api/v1/pencairan?nomor_pesanan=A1100')).data as { jenis: string }[];
      if (!cair.some((b) => b.jenis === 'ganti_rugi')) throw new Error('pencairan A1100 tanpa baris ganti_rugi');

      const hapus = await ambil(dasar, `/sim/api/v1/toko/${String(toko.sim_toko_id)}`, { method: 'DELETE', headers: admin });
      if (hapus.status !== 204) throw new Error(`hapus toko: status ${hapus.status}, seharusnya 204`);
      // Kunci toko yang sudah dihapus harus ikut mati.
      await baca('/sim/api/v1/jam', 401);
    },
  },
  {
    nama: 'Webhook: tanpa tanda tangan ditolak, kejadian sah untuk toko yang tidak dikenal diterima',
    jalankan: async (dasar) => {
      const badan = JSON.stringify({
        id: randomUUID(), jenis: 'jam.maju', sim_toko_id: randomUUID(), waktu_sim: '2026-12-01T09:00:00+07:00', data: {},
      });
      const kirim = (header: Record<string, string>) => ambil(dasar, '/api/webhook/pasarsim', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...header }, body: badan,
      });
      const { galat } = await json(await kirim({}), 401) as { galat?: { kode?: string } };
      if (galat?.kode !== 'TANDA_TANGAN_SALAH') throw new Error(`kode ${galat?.kode}, seharusnya TANDA_TANGAN_SALAH`);
      const tandaTangan = tandaTangani(badan, process.env.WEBHOOK_SECRET ?? '');
      const { diterima } = await json(await kirim({ 'X-PasarSim-Tanda-Tangan': tandaTangan }), 200);
      if (diterima !== true) throw new Error(`diterima ${diterima}, seharusnya true`);
    },
  },
];

const pesanGalat = (e: unknown) => {
  if (!(e instanceof Error)) return String(e);
  // fetch hanya menulis "fetch failed". Alasan sebenarnya (ECONNREFUSED, batas waktu) ada di cause.
  return e.cause instanceof Error ? `${e.message}: ${e.cause.message}` : e.message;
};

export async function jalankanAsap(dasar: string, kasus: KasusAsap[]): Promise<{ nama: string; galat?: string }[]> {
  const hasil: { nama: string; galat?: string }[] = [];
  // Berurutan, karena kasus PasarSim membuat lalu menghapus toko.
  for (const k of kasus) {
    try {
      await k.jalankan(dasar);
      hasil.push({ nama: k.nama });
    } catch (e) {
      hasil.push({ nama: k.nama, galat: pesanGalat(e) });
    }
  }
  return hasil;
}

async function utama() {
  const dasar = process.argv[2];
  if (!dasar) {
    console.error('Pakai: npx tsx skrip/ci/asap.ts <alamat dasar>');
    process.exitCode = 1;
    return;
  }
  const kasus = process.env.PASARSIM_ADMIN_KEY ? [...KASUS_BACA, ...KASUS_PASARSIM] : KASUS_BACA;
  const hasil = await jalankanAsap(dasar, kasus);
  for (const h of hasil) console.log(h.galat ? `GAGAL  ${h.nama}: ${h.galat}` : `lulus  ${h.nama}`);
  if (hasil.some((h) => h.galat)) process.exitCode = 1;
}

// tsx menjalankan berkas ini sebagai CommonJS (package.json tanpa "type": "module").
if (require.main === module) utama();
