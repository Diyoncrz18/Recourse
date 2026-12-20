// Uji asap: memanggil endpoint aplikasi yang sedang jalan. npx tsx skrip/ci/asap.ts <alamat dasar>
// Rencana CI/CD ketat Task 3. Dipakai job uji-asap (build di atas PostgreSQL) dan asap-produksi (hanya KASUS_BACA).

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

// Butuh PASARSIM_ADMIN_KEY. Membuat toko simulasi lalu menghapusnya.
// TODO(#11): isi kasus "PasarSim: buat, baca, hapus toko simulasi" (rencana CI/CD Task 3 langkah 2) sesudah PR #71 masuk.
export const KASUS_PASARSIM: KasusAsap[] = [];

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
