# Recourse Fase 4: Pengerasan dan Rilis Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Catatan aturan lomba.** Sama dengan fase 1 sampai 3: AI boleh ikut menulis kode, termasuk inti, asal dideklarasikan. Tugas bertanda **[inti]** adalah yang paling mungkin ditanya juri. Sesudah 6 Januari 2027 pukul 23.59 WIB kode, arsitektur, dan fitur inti tidak boleh diubah, jadi fase ini berakhir dengan pembekuan pada 3 Januari.

**Goal:** Pada 3 Januari 2027 fitur dibekukan dalam keadaan tahan dipakai juri (jenis kasus ketiga, pagar biaya, akun demo yang bisa direset, putar ulang yang tetap hidup saat kuota habis), dan pada 6 Januari siang semua berkas lomba sudah terkumpul.

**Architecture:** Selisih berat memakai loop, gerbang, dan kartu yang sama dengan paket hilang, hanya detektor dan rumusnya yang baru. Pagar biaya dihitung dari tabel yang sudah ada. Putar ulang adalah berkas JSON di repo yang ditampilkan halaman statis, sehingga tidak bergantung pada basis data maupun model.

**Tech Stack:** Sama dengan fase 1. Tidak ada dependensi baru.

**Spec:** `docs/2026-12-09-ide-a-rancangan.md` bagian 12 sampai 15, dirinci `docs/recourse/04-spesifikasi-agen.md` (bagian 12 sampai 15), `03-kontrak-api.md` (bagian A.3, C.2, C.3, E), dan `02-model-data.md` (bagian 6.3, 6.4). Aturan berkas lomba ada di `docs/lomba/daftar-periksa-pengumpulan.md`. Bila rencana ini berbeda dengan dokumen itu, dokumen itu yang berlaku.

**Prasyarat:** semua butir "Selesai fase 3" tercentang, dan keputusan 29 Desember tentang selisih berat sudah diambil.

**Garis potong.** Task 1 (selisih berat) adalah garis potong nomor 2 di rancangan. Bila dipotong, lewati Task 1 dan seluruh angka "sesudah selisih berat" di rencana ini kembali ke angka fase 3 (8 kasus, 4 run, ditemukan Rp947.000). Task 2, 3, 5, 6, dan 7 tidak boleh dipotong. Dari Task 4, yang boleh dipotong hanya halaman `/putar-ulang`.

**Tanggal.** Task 1 sampai 5 selesai 2 Januari. Task 6 pada 3 Januari. Task 7 pada 4 sampai 6 Januari.

## Global Constraints

- Node.js 24, TypeScript `strict`, versi pustaka terkunci. Tidak ada dependensi baru.
- Nama status, alat, kode galat, dan kolom sama persis dengan `02-model-data.md` dan `04-spesifikasi-agen.md`.
- Uang bilangan bulat rupiah. Toleransi berat 200 gram berarti selisih 200 gram bukan kasus dan 201 gram adalah kasus.
- Minggu ISO dan awal hari dihitung dalam WIB (UTC+7). Pagar biaya memakai jam dinding, tenggat memakai jam simulasi.
- Halaman `/putar-ulang` dan beranda tidak mengimpor apa pun dari `@/db`, `@/layanan`, atau `@/agen`.
- Rahasia hanya di variabel lingkungan. Kode akses akun tetap memang diumumkan di README, tetapi yang disimpan hanya SHA-256-nya.
- Semua data di video, tangkapan layar, dan rekaman putar ulang adalah data sintetis.
- Angka dari simulator selalu ditulis sebagai hasil pada data simulasi, tidak pernah sebagai bukti dampak.
- Uji tidak memanggil Gemini. Teks antarmuka tanpa tanda pisah panjang. Commit *conventional* berbahasa Indonesia tanpa trailer alat AI.
- Commit terakhir yang mengubah kode terjadi paling lambat 6 Januari 2027. Targetnya 3 Januari.

## Review Focus

1. **Kuota harian habis di tengah pekerjaan.** Run berhenti rapi, tetap `berjalan`, kuncinya lepas, layar menjelaskan dan menawarkan putar ulang. Uji di Task 2.
2. **Cookie toko yang sudah kedaluwarsa atau dihapus.** Dijawab 401 dan pengunjung kembali ke beranda, bukan halaman galat. Uji di Task 3.
3. **Dua juri memakai kode akses yang sama dan salah satunya menekan reset.** Yang lain tidak mendapat galat server: kasus lama dijawab 404 dan run lama berhenti diam-diam. Uji di Task 3.
4. **Selisih berat di batas.** Tepat di toleransi, tarif sama sehingga selisih Rp0, dan potongan yang jatuh di dua minggu berbeda (termasuk pergantian tahun). Uji di Task 1.
5. **Basis data tidur atau Gemini mati saat juri membuka tautan.** Beranda dan putar ulang tetap tampil. Uji di Task 4.

---

## Urutan dan ketergantungan

| Task | Butuh | Jalur kerja |
|---|---|---|
| 1 Selisih berat | fase 3 | simulator dan data, agen dan backend |
| 2 Pagar biaya | fase 3 | agen dan backend |
| 3 Kedaluwarsa, akun tetap, reset demo | 2 | agen dan backend, frontend |
| 4 Beranda dan putar ulang | fase 3 | frontend |
| 5 Eval dan cek kesehatan | 1, 2, 3 | semua |
| 6 README final dan pembekuan | 1 sampai 5 | semua |
| 7 Paket pengumpulan | 6 | semua |

Task 1, 2, dan 4 bisa dikerjakan tiga orang secara bersamaan.

---

### Task 1: Selisih berat [inti]

**Files:**
- Modify: `src/bersama/aturan.ts`, `src/inti/hitung.ts`, `src/inti/detektor.ts`, `src/inti/validator-teks.ts`, `src/inti/kartu.ts`, `src/sim/keputusan-klaim.ts`, `src/sim/kejadian.ts`, `src/app/sim/panel/kejadian/route.ts`, `src/komponen/pasarsim/tombol-panel.tsx`, `src/layanan/sinkron.ts`, `src/agen/prompt.ts`, `tests/bantuan/alur.ts`
- Create: `public/contoh/timbangan-1.jpg`
- Test: `tests/inti/selisih-berat.test.ts`, `tests/sim/keputusan-klaim.test.ts` (tambah), `tests/app/sim/panel-timbang.test.ts`, `tests/agen/selisih-berat.test.ts`, dan pembaruan uji lama

**Interfaces:**
- Consumes: `biayaLogistik`, `cariAturan`, `tenggatKlaim`, `ATURAN_BENIH`, `TemuanKasus`, `putuskanKlaim`, `simpanTemuan`, `angkaSahKasus`, `bangunKartu`, `kasusUji`, `RENCANA`, `AJUKAN`, `dataApi`, `bangunDataBenih`, `T0_BAWAAN`
- Produces:

```ts
// src/bersama/aturan.ts (tambahan, dipakai Recourse dan PasarSim)
export function selisihBerat(a: AturanKlaim, p: { berat_produk_gram: number; berat_ditagih_gram: number }):
  { biaya_ditagih: number; biaya_seharusnya: number; selisih: number };      // selisih 0 bila tidak melewati toleransi
// src/inti/hitung.ts (tambahan)
export function hitungNilaiSelisihBerat(a: AturanKlaim,
  pesanan: { nomor: string; berat_produk_gram: number; berat_ditagih_gram: number }[]): RincianNilai;   // rumus 'selisih_berat'
// src/inti/detektor.ts (tambahan)
export function mingguIso(t: Date): string;                                  // '2026-W48', dihitung dalam WIB
export function deteksiSelisihBerat(pesanan: Pesanan[], pencairan: BarisPencairan[], aturan: AturanKlaim[], sekarang: Date): TemuanKasus[];
// src/sim/kejadian.ts (tambahan)
export function salahTimbang(db: Db, simTokoId: string, nomorPesanan: string, beratDitagihGram: number): Promise<KejadianWebhook>;
// tests/bantuan/alur.ts (tambahan)
export const TEKS_BERAT: string;
// 'Tiga paket SiCepat ditagih lebih berat daripada berat produknya. Kami mengajukan pengembalian selisih biaya Rp4.140 untuk pesanan A1134, A1135, dan A1136.'
// KasusUji.panel.salahTimbang(nomor: string, gram: number): Promise<void>
```

Aturan yang ditetapkan rencana ini:

| Hal | Keputusan |
|---|---|
| `biaya_ditagih`, `biaya_seharusnya` | `biayaLogistik(berat_ditagih_gram)` dan `biayaLogistik(berat_produk_gram)` |
| Pesanan ikut kasus | `berat_ditagih_gram - berat_produk_gram > 200` dan `selisih > 0` |
| Pengelompokan | Per jasa kirim, per `mingguIso` tanggal potongan. Tanggal potongan adalah `dicatat_pada` baris `biaya_logistik` terakhir pesanan itu |
| `waktu_acuan`, `tenggat` | Tanggal potongan paling awal di kelompok, ditambah 7 hari |
| `status_awal` | `hangus` bila `sekarang` melewati tenggat, selain itu `terbuka` |
| Urutan `nomor_pesanan` dan `per_pesanan` | Menaik menurut nomor |
| Foto timbangan | Satu foto pada salah satu pesanan kasus sudah memenuhi bukti wajib |
| Badan `salah_timbang` | `berat_ditagih_gram` bilangan bulat 1 sampai 50.000. Tidak lebih besar daripada berat ditagih sekarang: 409 `KEJADIAN_TIDAK_BERLAKU` |

```ts
// shortcut: satu foto timbangan mewakili semua pesanan di kasus.
// Pasar sungguhan meminta foto per pesanan, ubah keadaanBukti saat itu.
```

Templat kartu `ajukan_klaim` untuk selisih berat:

| Bagian | Isi |
|---|---|
| `judul` | `Ajukan klaim selisih berat, <n> pesanan <nama jasa kirim>` |
| `sekarang` | `<n> paket ditagih lebih berat daripada berat produknya`, `Selisih biaya <nilai> belum diklaim`, `Tenggat klaim: <sisaWaktu>` |
| `jika_disetujui` | `Klaim <nilai> diajukan ke <nama jasa kirim> lewat PasarSim`, `Dana masuk bila pasar menyetujui` |
| `rumus` | `Selisih biaya <n> pesanan: <selisih 1> + <selisih 2> + ... = <nilai>` |

`angkaSahKasus` untuk rumus `selisih_berat`: nilai klaim, lalu `biaya_ditagih`, `biaya_seharusnya`, dan `selisih` tiap pesanan, tanpa pengulangan. Pengantar run memuat baris `Pesanan: A1134, A1135, A1136` dan nilai klaimnya.

Batas yang disadari: tombol "salah timbang" yang ditekan dua kali untuk pesanan yang sudah masuk kasus bisa membuat pesanan itu terhitung di dua kasus. Naskah demo tidak melakukannya.

- [ ] **Step 1: Siapkan `timbangan-1.jpg`** buatan sendiri, di bawah 300 KB, tanpa data pribadi.

- [ ] **Step 2: Tulis uji yang gagal di `tests/inti/selisih-berat.test.ts`**

```ts
const SB = cariAturan(ATURAN_BENIH, 'sicepat', 'selisih_berat')!;
const { pesanan, pencairan } = dataApi(bangunDataBenih());
const hari = (n: number) => new Date(T0_BAWAAN.getTime() + n * 86_400_000);

test.each([
  [400, 2400, 3220, 690, 2530],     // A1134
  [300, 1200, 1840, 690, 1150],     // A1135
  [350, 900, 1150, 690, 460],       // A1136
  [400, 550, 1150, 690, 0],         // A1138: 150 g, di bawah toleransi walau tarifnya beda
  [400, 600, 1150, 690, 0],         // tepat 200 g: bukan kasus
  [400, 601, 1150, 690, 460],       // 201 g: kasus
  [1500, 1900, 1840, 1840, 0],      // A1139: lewat toleransi tetapi tarifnya sama
])('produk %i g ditagih %i g', (berat_produk_gram, berat_ditagih_gram, biaya_ditagih, biaya_seharusnya, selisih) => {
  expect(selisihBerat(SB, { berat_produk_gram, berat_ditagih_gram })).toEqual({ biaya_ditagih, biaya_seharusnya, selisih });
});
test.each([
  ['2026-11-29T02:00:00Z', '2026-W48'],      // T0 - 2 hari, Minggu
  ['2026-11-29T16:59:59Z', '2026-W48'],      // Minggu 23.59 WIB
  ['2026-11-29T17:00:00Z', '2026-W49'],      // Senin 00.00 WIB
  ['2026-12-01T02:00:00Z', '2026-W49'],      // T0
  ['2027-01-01T05:00:00Z', '2026-W53'],      // 1 Januari 2027 masih minggu ke-53 tahun 2026
  ['2027-01-04T05:00:00Z', '2027-W01'],
])('minggu ISO %s', (iso, harapan) => { expect(mingguIso(new Date(iso))).toBe(harapan); });

test('data benih: tiga pesanan menjadi satu kasus senilai Rp4.140', () => {
  const t = deteksiSelisihBerat(pesanan, pencairan, ATURAN_BENIH, T0_BAWAAN);
  expect(t).toHaveLength(1);
  expect(t[0]).toMatchObject({ kunci_sumber: 'selisih_berat:sicepat:2026-W48', jenis: 'selisih_berat', jasa_kirim: 'sicepat',
    nomor_pesanan: ['A1134', 'A1135', 'A1136'], nilai_klaim: 4140, waktu_acuan: hari(-2), tenggat: hari(5), status_awal: 'terbuka' });
  expect(t[0].rincian_nilai).toMatchObject({ rumus: 'selisih_berat', nilai: 4140, per_pesanan: [
    { nomor: 'A1134', berat_produk_gram: 400, berat_ditagih_gram: 2400, biaya_ditagih: 3220, biaya_seharusnya: 690, selisih: 2530 },
    { nomor: 'A1135', selisih: 1150 }, { nomor: 'A1136', selisih: 460 }] });
});
test('tenggat inklusif: tepat di tenggat masih terbuka, satu milidetik sesudahnya hangus', () => {
  expect(deteksiSelisihBerat(pesanan, pencairan, ATURAN_BENIH, hari(5))[0].status_awal).toBe('terbuka');
  expect(deteksiSelisihBerat(pesanan, pencairan, ATURAN_BENIH, new Date(hari(5).getTime() + 1))[0].status_awal).toBe('hangus');
});
test('potongan di minggu lain menjadi kasus tersendiri', () => {
  const a1138 = pesanan.map((p) => (p.nomor === 'A1138' ? { ...p, berat_ditagih_gram: 2400 } : p));
  const koreksi = { nomor_pesanan: 'A1138', jenis: 'biaya_logistik', jumlah: -2070, dicatat_pada: T0_BAWAAN.toISOString() };
  const t = deteksiSelisihBerat(a1138, [...pencairan, koreksi as BarisPencairan], ATURAN_BENIH, T0_BAWAAN);
  expect(t.map((x) => [x.kunci_sumber, x.nilai_klaim])).toEqual(
    [['selisih_berat:sicepat:2026-W48', 4140], ['selisih_berat:sicepat:2026-W49', 2530]]);
  expect(t[1]).toMatchObject({ nomor_pesanan: ['A1138'], waktu_acuan: T0_BAWAAN, tenggat: hari(7) });
});
test('angka sah untuk teks klaim selisih berat', () => {
  const t = deteksiSelisihBerat(pesanan, pencairan, ATURAN_BENIH, T0_BAWAAN)[0];
  expect(angkaSahKasus({ nilai_klaim: t.nilai_klaim, rincian_nilai: t.rincian_nilai }).sort((a, b) => a - b))
    .toEqual([460, 690, 1150, 1840, 2530, 3220, 4140]);
});
```

- [ ] **Step 3: Tambahkan uji yang gagal di `tests/sim/keputusan-klaim.test.ts`**

```ts
const LENGKAP_SB = [{ jenis: 'resi' }, { jenis: 'detail_pesanan' }, { jenis: 'foto_timbangan' }];
const klaimSb = (ubah = {}) => ({ jenis: 'selisih_berat' as const, nomor_pesanan: ['A1134', 'A1135', 'A1136'], nilai_diminta: 4140,
  bukti: LENGKAP_SB, diajukan_pada: T0_BAWAAN, ...ubah });

test.each([
  [klaimSb(), { status: 'disetujui', nilai_disetujui: 4140, alasan: null }],
  [klaimSb({ nilai_diminta: 9999 }), { status: 'disetujui', nilai_disetujui: 4140, alasan: null }],
  [klaimSb({ nilai_diminta: 1000 }), { status: 'disetujui', nilai_disetujui: 1000, alasan: null }],
  [klaimSb({ bukti: LENGKAP_SB.slice(0, 2) }), { status: 'ditolak', nilai_disetujui: null, alasan: 'Bukti wajib tidak lengkap: foto_timbangan' }],
  [klaimSb({ diajukan_pada: new Date(T0_BAWAAN.getTime() + 5 * 86_400_000 + 1) }), { status: 'ditolak', nilai_disetujui: null, alasan: 'Klaim diajukan setelah tenggat.' }],
  [klaimSb({ nomor_pesanan: ['A1138', 'A1139'] }), { status: 'ditolak', nilai_disetujui: null, alasan: 'Tidak ada selisih berat di atas toleransi.' }],
])('klaim selisih berat %#', (k, harapan) => { expect(putus(k)).toEqual(harapan); });
```

- [ ] **Step 4: Tulis uji yang gagal di `tests/app/sim/panel-timbang.test.ts`**

```ts
test('tombol "salah timbang" mengganti berat, menambah potongan, dan mengirim webhook', async () => {
  expect((await kejadian({ jenis: 'salah_timbang', nomor_pesanan: 'A1138', berat_ditagih_gram: 2400 })).status).toBe(200);
  expect((await ambilPesanan(db, simTokoId, 'A1138'))!.berat_ditagih_gram).toBe(2400);
  const potongan = (await daftarPencairan(db, simTokoId, 'A1138')).filter((b) => b.jenis === 'biaya_logistik');
  expect(potongan.at(-1)).toMatchObject({ jumlah: -2070 });                  // 3.220 dikurangi 1.150 yang sudah ditagih
  expect(JSON.parse(tangkapWebhook.mock.calls.at(-1)![1].body).jenis).toBe('pencairan.dipotong');
});
test.each([
  [{ jenis: 'salah_timbang', nomor_pesanan: 'A1148', berat_ditagih_gram: 2400 }, [409, 'KEJADIAN_TIDAK_BERLAKU']],     // belum terkirim
  [{ jenis: 'salah_timbang', nomor_pesanan: 'A1138', berat_ditagih_gram: 550 }, [409, 'KEJADIAN_TIDAK_BERLAKU']],      // tidak lebih berat
  [{ jenis: 'salah_timbang', nomor_pesanan: 'A1138', berat_ditagih_gram: 0 }, [422, 'BADAN_TIDAK_SAH']],
  [{ jenis: 'salah_timbang', nomor_pesanan: 'A1138', berat_ditagih_gram: 50001 }, [422, 'BADAN_TIDAK_SAH']],
  [{ jenis: 'salah_timbang', nomor_pesanan: 'A1138', berat_ditagih_gram: 1200.5 }, [422, 'BADAN_TIDAK_SAH']],
])('kejadian yang ditolak %#', async (badan, harapan) => { expect(await kodePanel(badan)).toEqual(harapan); });
```

`kejadian`, `tangkapWebhook`, dan `kodePanel` sama dengan uji panel fase 1 dan fase 3.

- [ ] **Step 5: Tulis uji yang gagal di `tests/agen/selisih-berat.test.ts`**

```ts
const MINTA = [{ nama: 'minta_bukti', argumen: { jenis: ['foto_timbangan'], alasan: 'Foto timbangan wajib untuk klaim selisih berat.' } }];
const SUSUN_SB = [{ nama: 'susun_klaim', argumen: { teks: TEKS_BERAT } }];

test('toko baru: sembilan kasus, lima run, ditemukan Rp951.140', async () => {
  const { toko, l } = await tokoDemoUji();
  expect((await sinkronkanToko(l, toko.id)).kasus_baru).toBe(9);
  expect(await l.db.select().from(run)).toHaveLength(5);
  expect((await hitungPapan(l, toko)).uang).toMatchObject({ ditemukan: 951140, hangus: 313000 });
  expect((await sinkronkanToko(l, toko.id)).kasus_baru).toBe(0);
});
test('alur penuh: minta foto timbangan, susun, kartu, setujui, dana masuk', async () => {
  const k = await kasusUji('A1134', [RENCANA, MINTA, SUSUN_SB, AJUKAN]);
  await k.maju(); await k.maju();
  expect(await k.kartu()).toMatchObject({ jenis: 'bukti' });
  await tambahBukti(k.l.db, { toko_id: k.toko.id, nomor_pesanan: 'A1135', jenis: 'foto_timbangan', nama_berkas: 'timbangan-1.jpg',
    tipe_mime: 'image/jpeg', ukuran_byte: 1, aset_statis: '/contoh/timbangan-1.jpg', sumber: 'contoh' });
  await k.putuskan({ keputusan: 'dipenuhi' });
  await k.maju(); await k.maju();
  expect((await k.kartu())!.kartu).toMatchObject({ judul: 'Ajukan klaim selisih berat, 3 pesanan SiCepat',
    sekarang: ['3 paket ditagih lebih berat daripada berat produknya', 'Selisih biaya Rp4.140 belum diklaim', 'Tenggat klaim: sisa 5 hari'],
    rumus: 'Selisih biaya 3 pesanan: Rp2.530 + Rp1.150 + Rp460 = Rp4.140', teks_klaim: TEKS_BERAT });
  await k.putuskan({ keputusan: 'setujui' });
  expect((await k.l.pasar.klaim((await k.kasus()).id_klaim_sim!))!).toMatchObject({ jenis: 'selisih_berat', nilai_diminta: 4140,
    nomor_pesanan: ['A1134', 'A1135', 'A1136'] });
  await k.panel.majuJam(); await k.sinkron();
  expect((await k.kasus()).status).toBe('dana_masuk');
  expect((await hitungPapan(k.l, k.toko)).uang.kembali).toBe(4140);
});
test('teks klaim dengan angka di luar rincian ditolak validator', async () => {
  const k = await kasusUji('A1134', [RENCANA, [{ nama: 'susun_klaim', argumen: { teks: TEKS_BERAT.replace('Rp4.140', 'Rp41.400') } }]]);
  await k.maju(); await k.maju();
  expect(await k.hasilTerakhir()).toMatchObject({ nama_alat: 'susun_klaim', hasil: { galat: { kode: 'TEKS_TIDAK_SAH' } } });
});
test('salah timbang lewat panel membuka kasus kedua tanpa mengubah kasus pertama', async () => {
  const k = await kasusUji('A1134');
  await k.panel.salahTimbang('A1138', 2400); await k.sinkron();
  const sb = (await daftarKasus(k.l.db, k.toko.id)).filter((x) => x.jenis === 'selisih_berat');
  expect(sb.map((x) => [x.kunci_sumber, x.nilai_klaim]).sort()).toEqual(
    [['selisih_berat:sicepat:2026-W48', 4140], ['selisih_berat:sicepat:2026-W49', 2530]]);
  expect((await hitungPapan(k.l, k.toko)).uang.ditemukan).toBe(953670);
});
test('mandat untuk kedua jenis kini berpenyebut tujuh', async () => {
  const k = await kasusUji('A1128');
  const lama = (await daftarKasus(k.l.db, k.toko.id)).map((x) => ({ jenis: x.jenis, nilai_klaim: x.nilai_klaim }));
  const dua: DrafMandat = { jenis_kasus: ['paket_hilang', 'selisih_berat'], aksi_agen: 'ajukan_klaim', syarat: { nilai_maks: 149999 }, keputusan: 'jalankan_sendiri' };
  expect(ujiMandat(dua, lama)).toEqual({ jendela_hari: 30, jumlah_kasus: 7, jumlah_cocok: 6, nilai_cocok: 501140 });
});
```

- [ ] **Step 6: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/selisih-berat.test.ts tests/sim/keputusan-klaim.test.ts tests/app/sim/panel-timbang.test.ts tests/agen/selisih-berat.test.ts`
Expected: FAIL karena fungsi belum ada dan `putuskanKlaim` belum mengenal `selisih_berat`.

- [ ] **Step 7: Tulis sisi bersama dan simulator**: `selisihBerat`, cabang `selisih_berat` di `putuskanKlaim` (urutan aturan di `03-kontrak-api.md` bagian C.3), `salahTimbang`, cabang panel, dan tombol "Salah timbang" di panel.

- [ ] **Step 8: Tulis sisi Recourse**: `mingguIso`, `hitungNilaiSelisihBerat`, `deteksiSelisihBerat`, pemanggilannya di langkah 2 sinkronisasi, `angkaSahKasus` dan templat kartu untuk rumus `selisih_berat`, serta baris pesanan di pengantar.

- [ ] **Step 9: Perbarui angka di uji lama.**

| Berkas uji | Fase 3 | Kini |
|---|---|---|
| `tests/layanan/sinkron.test.ts`, `sinkron-retur.test.ts` | 8 kasus, 4 run, ditemukan 947000 | 9 kasus, 5 run, ditemukan 951140 |
| `tests/app/api/webhook.test.ts`, `papan.test.ts` | 8 kasus | 9 |
| `tests/app/sim/api-retur.test.ts`, `tests/agen/tanggapi-retur.test.ts` | Tidak menghitung kasus | Tidak berubah |
| `tests/agen/mandat-jalan.test.ts` | Ditemukan 947000 pada uji abaikan | 951140 |

Mandat `MANDAT_150` tetap 5 dari 6 senilai Rp497.000 karena hanya menyebut paket hilang.

- [ ] **Step 10: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS untuk seluruh berkas uji.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat(selisih-berat): detektor, rumus, keputusan pasar, dan tombol salah timbang"
```

---

### Task 2: Pagar biaya

**Files:**
- Create: `src/layanan/pagar.ts`
- Modify: `src/agen/loop.ts`, `src/layanan/mandat.ts`, `src/agen/alat/foto.ts`, `src/layanan/sinkron.ts`, `src/layanan/sesi.ts`, `src/app/api/maju/route.ts`, `src/app/api/kasus/[id]/jalankan-ulang/route.ts`, `src/komponen/recourse/pemompa.tsx`, `src/app/(recourse)/dasbor/page.tsx`
- Test: `tests/layanan/pagar.test.ts`

**Interfaces:**
- Consumes: `Lingkungan` (`sekarang: () => Date`), `majukanRun`, `buatDrafMandat`, `buatRun`, `buatTokoDemo`, `kasusUji`, `lingkunganUji`
- Produces:

```ts
// src/layanan/pagar.ts
export function awalHariWib(sekarang: Date): Date;
export function panggilanLlmHariIni(db: Db, sekarang: Date): Promise<number>;
export function anggaranLlmHabis(l: Lingkungan): Promise<boolean>;
export function wajibAdaAnggaranLlm(l: Lingkungan): Promise<void>;                 // GalatApi(429, 'ANGGARAN_HABIS')
export function sisaRunHariIni(l: Lingkungan, tokoId: string): Promise<number>;
export function wajibBolehRunBaru(l: Lingkungan, tokoId: string): Promise<void>;   // GalatApi(429, 'BATAS_RUN_HARIAN')
export function wajibBolehTokoBaru(l: Lingkungan): Promise<void>;                  // GalatApi(429, 'BATAS_TOKO_HARIAN')
```

Cara hitung tiap pagar ada di `04-spesifikasi-agen.md` bagian 13. Akibat tiap pagar:

| Tempat | Saat pagar tercapai |
|---|---|
| `majukanRun`, sebelum memanggil model | Kunci dilepas, hasil `{ terhenti: 'ANGGARAN_HABIS' }`, run tetap `berjalan` |
| `POST /api/maju` | 429 `ANGGARAN_HABIS`. Pemompa berhenti dan dasbor menampilkan pita "Kuota agen hari ini habis. Pekerjaan dilanjutkan besok." dengan tautan ke `/putar-ulang` |
| `buatDrafMandat` | 429 `ANGGARAN_HABIS`, model tidak dipanggil |
| `periksa_foto` | Hasil alat galat `ANGGARAN_HABIS`, model tidak dipanggil |
| Sinkronisasi langkah 4 | Kasus tetap dibuat, run tidak dibuat. Sisa jatah dibagi menurut tenggat terdekat |
| `POST /api/kasus/{id}/jalankan-ulang` | 429 `BATAS_RUN_HARIAN`. Kasus `terbuka` yang belum punya run boleh memakai endpoint ini |
| `POST /api/demo` | 429 `BATAS_TOKO_HARIAN` sebelum memanggil PasarSim |

`ANGGARAN_HABIS` sebagai kode hasil alat hanya dipakai `periksa_foto` (`04-spesifikasi-agen.md` bagian 6). Variabel batas yang kosong memakai nilai bawaan 2000, 12, dan 300, supaya uji fase sebelumnya tidak perlu mengatur lingkungan.

- [ ] **Step 1: Tulis uji yang gagal di `tests/layanan/pagar.test.ts`**

```ts
const BESOK = new Date(Date.now() + 24 * 3_600_000);               // selalu sesudah awal hari WIB berikutnya
beforeEach(() => { vi.stubEnv('BATAS_PANGGILAN_LLM_HARIAN', '2000'); vi.stubEnv('BATAS_RUN_PER_TOKO_PER_HARI', '12'); vi.stubEnv('BATAS_TOKO_BARU_PER_HARI', '300'); });

test.each([
  ['2026-12-31T16:59:59Z', '2026-12-30T17:00:00Z'],
  ['2026-12-31T17:00:00Z', '2026-12-31T17:00:00Z'],
  ['2027-01-01T03:00:00Z', '2026-12-31T17:00:00Z'],
])('awal hari WIB dari %s', (iso, harapan) => { expect(awalHariWib(new Date(iso)).toISOString()).toBe(new Date(harapan).toISOString()); });

test('kuota habis di tengah run: berhenti rapi, kunci lepas, model tidak dipanggil', async () => {
  vi.stubEnv('BATAS_PANGGILAN_LLM_HARIAN', '2');
  const k = await kasusUji('A1128', [RENCANA, SUSUN, AJUKAN]);
  await k.maju(); await k.maju();
  expect(await k.maju()).toMatchObject({ status: 'berjalan', terhenti: 'ANGGARAN_HABIS' });
  expect(k.model.permintaan).toHaveLength(2);
  expect((await k.run()).dikunci_sampai).toBeNull();
  k.l.sekarang = () => BESOK;                                       // hari berganti, hitungan mulai dari nol
  expect((await k.maju()).terhenti).toBeUndefined();
});
test('yang dihitung: langkah model, periksa_foto, dan mandat yang dibuat hari ini', async () => {
  const k = await kasusUji('A1128', [RENCANA]);
  await k.maju();                                                   // satu langkah model
  k.model.jawabTerstruktur.push(jawab());
  await buatDrafMandat(k.l, k.toko, { teks: 'Klaim paket hilang di bawah 150 ribu langsung ajukan saja' });
  expect(await panggilanLlmHariIni(k.l.db, k.l.sekarang())).toBe(2);
  expect(await panggilanLlmHariIni(k.l.db, BESOK)).toBe(0);
});
test('penerjemah mandat dan periksa_foto menolak saat kuota habis', async () => {
  vi.stubEnv('BATAS_PANGGILAN_LLM_HARIAN', '1');
  const k = await kasusUji('A1128', [RENCANA]);
  await k.maju();
  await expect(buatDrafMandat(k.l, k.toko, { teks: 'Klaim kecil langsung ajukan saja' })).rejects.toMatchObject({ status: 429, kode: 'ANGGARAN_HABIS' });
  expect(k.model.permintaanTerstruktur).toHaveLength(0);
});
test('jatah run habis: kasus tetap terbuka tanpa run, dan jatah diberikan ke tenggat terdekat', async () => {
  vi.stubEnv('BATAS_RUN_PER_TOKO_PER_HARI', '3');
  const { toko, l } = await tokoDemoUji();
  expect((await sinkronkanToko(l, toko.id)).kasus_baru).toBe(9);
  const semua = await daftarKasus(l.db, toko.id);
  const berRun = new Set((await l.db.select().from(run)).map((r) => r.kasus_id));
  expect(semua.filter((x) => berRun.has(x.id)).map((x) => x.nomor_pesanan[0]).sort()).toEqual(['A1128', 'A1131', 'A1137']);
  const a1124 = semua.find((x) => x.nomor_pesanan[0] === 'A1124')!;
  expect(a1124.status).toBe('terbuka');
  await expect(wajibBolehRunBaru(l, toko.id)).rejects.toMatchObject({ status: 429, kode: 'BATAS_RUN_HARIAN' });
  l.sekarang = () => BESOK;
  expect(await sisaRunHariIni(l, toko.id)).toBe(3);
});
test('batas toko baru: yang kedua ditolak sebelum PasarSim dipanggil, toko tetap tidak dihitung', async () => {
  vi.stubEnv('BATAS_TOKO_BARU_PER_HARI', '1');
  await buatTokoDemo(db, 'tetap', { nama: 'Akun Juri', kodeAkses: 'kode-uji-1' });
  kukiTiruan.kosongkan();
  expect((await POST_DEMO()).status).toBe(201);
  kukiTiruan.kosongkan();
  expect(await kode(await POST_DEMO())).toEqual([429, 'BATAS_TOKO_HARIAN']);
  expect(await db.select().from(simToko)).toHaveLength(2);
});
test('rute maju menjawab 429 saat kuota habis', async () => {
  vi.stubEnv('BATAS_PANGGILAN_LLM_HARIAN', '0');
  // siapkan toko bersesi seperti uji maju fase 2
  expect(await kode(await maju({}))).toEqual([429, 'ANGGARAN_HABIS']);
});
```

`jawab()` adalah pembantu dari uji penerjemah fase 3. Pindahkan ke `tests/bantuan/alur.ts` supaya dipakai bersama.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/layanan/pagar.test.ts`
Expected: FAIL karena `src/layanan/pagar.ts` belum ada.

- [ ] **Step 3: Tulis `src/layanan/pagar.ts` dan pasang di tujuh tempat pada tabel di atas.** Tiap hitungan adalah satu kueri `count` dengan saringan `dibuat_pada >= awalHariWib(l.sekarang())`.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Tampilkan keadaan pagar di layar.** Pita kuota di dasbor, pesan "Jatah agen untuk toko ini hari ini habis" pada kasus tanpa run, dan pesan "Demo sedang ramai, coba lagi besok atau lihat putar ulang" di beranda untuk `BATAS_TOKO_HARIAN`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(pagar): batas panggilan model, run per toko, dan toko baru per hari"
```

---

### Task 3: Kedaluwarsa, akun tetap, dan reset demo

**Files:**
- Create: `src/app/api/masuk/route.ts`, `src/app/api/keluar/route.ts`, `src/app/api/demo/reset/route.ts`, `skrip/buat-toko-tetap.ts`, `src/komponen/recourse/tombol-reset.tsx`
- Modify: `src/layanan/sesi.ts`, `src/app/api/demo/route.ts`, `src/agen/loop.ts`, `src/app/(recourse)/layout.tsx`
- Test: `tests/layanan/sesi-akun.test.ts`, `tests/app/api/reset.test.ts`

**Interfaces:**
- Consumes: `tokoDariSesi`, `wajibToko`, `buatTokoDemo`, `adminResetToko`, `adminHapusToko`, `pasangBuktiBawaan`, `sinkronkanToko`, `NAMA_KUKI`, `kukiTiruan`, `GalatPasar`
- Produces:

```ts
// src/layanan/sesi.ts (tambahan)
export function hapusTokoKedaluwarsa(l: Lingkungan): Promise<{ dihapus: number; gagal: number }>;
export function masukDenganKode(db: Db, kode: string): Promise<BarisToko>;         // GalatApi(401, 'KODE_SALAH')
export function resetTokoDemo(l: Lingkungan, toko: BarisToko): Promise<void>;      // GalatApi(502, 'PASAR_TIDAK_MENJAWAB')
```

Aturan yang ditetapkan rencana ini:

| Hal | Keputusan |
|---|---|
| Sesi toko pengunjung | Sah selama `l.sekarang() <= kedaluwarsa_pada`. Sesudahnya `tokoDariSesi` mengembalikan `null` walau barisnya belum dihapus |
| Penghapusan | PasarSim dulu (`adminHapusToko`), lalu baris `toko`. Kegagalan satu toko dihitung di `gagal` dan tidak menghentikan `POST /api/demo` |
| Toko `tetap` | `kedaluwarsa_pada` kosong, tidak pernah dihapus, tidak dihitung pagar toko baru |
| Reset | PasarSim dulu. Bila gagal, data Recourse tidak disentuh. Bila berhasil: hapus kasus, mandat, dan bukti toko dalam satu transaksi, pasang bukti bawaan, lalu sinkronisasi |
| Run yang hilang karena reset | `majukanRun` untuk run yang sudah tidak ada mengembalikan `{ terhenti: 'TERKUNCI' }`, dan langkah yang gagal ditulis karena run-nya hilang tidak menjadi galat 500 |
| Halaman bersesi tanpa sesi sah | Dialihkan ke `/` dengan pesan "Sesi demo sudah berakhir. Mulai lagi?" |
| Kode akses | 10 karakter acak dari `crypto.randomBytes`, dicetak skrip satu kali. Badan `{ kode }` 4 sampai 64 karakter |

- [ ] **Step 1: Tulis uji yang gagal di `tests/layanan/sesi-akun.test.ts`**

```ts
// Rute memakai lingkungan uji baru tiap permintaan, jadi jam dinding diatur lewat vi.setSystemTime, bukan lewat l.sekarang.
const jam = (n: number) => new Date(new Date('2026-12-30T03:00:00Z').getTime() + n * 3_600_000);
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(jam(0)); });
afterEach(() => { vi.useRealTimers(); });

test('sesi pengunjung sah sampai tepat 24 jam, lalu dijawab 401', async () => {
  const { toko } = await tokoDemoUji();                              // dibuat pada jam(0)
  masukSebagai(toko);
  vi.setSystemTime(jam(24));
  expect((await GET_PAPAN()).status).toBe(200);
  vi.setSystemTime(new Date(jam(24).getTime() + 1));
  expect(await kode(await GET_PAPAN())).toEqual([401, 'BELUM_MASUK']);
});
test('toko kedaluwarsa dihapus beserta isinya dan toko simulasinya, toko tetap tidak', async () => {
  const lama = await tokoDemoUji();
  await sinkronkanToko(lama.l, lama.toko.id);
  const tetap = await buatTokoDemo(db, 'tetap', { nama: 'Akun Juri', kodeAkses: 'kode-uji-1' });
  vi.setSystemTime(jam(25));
  expect(await hapusTokoKedaluwarsa(lama.l)).toEqual({ dihapus: 1, gagal: 0 });
  expect((await db.select().from(toko)).map((t) => t.id)).toEqual([tetap.id]);
  expect(await db.select().from(kasus)).toHaveLength(0);
  expect(await db.select().from(simToko)).toHaveLength(1);
});
test('PasarSim mati saat menghapus: toko itu dilewati dan toko baru tetap bisa dibuat', async () => {
  const lama = await tokoDemoUji();
  vi.setSystemTime(jam(25));
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed'); }));
  expect(await hapusTokoKedaluwarsa(lama.l)).toEqual({ dihapus: 0, gagal: 1 });
  expect(await db.select().from(toko)).toHaveLength(1);
});
test('cookie milik toko yang sudah dihapus dijawab 401', async () => {
  kukiTiruan.set(NAMA_KUKI, 'token-yang-tidak-ada');
  expect(await kode(await GET_PAPAN())).toEqual([401, 'BELUM_MASUK']);
});
test('masuk dengan kode akses: yang benar memasang cookie toko tetap, yang salah 401', async () => {
  const tetap = await buatTokoDemo(db, 'tetap', { nama: 'Akun Juri', kodeAkses: 'kode-uji-1' });
  expect(tetap.kode_akses_hash).toMatch(/^[0-9a-f]{64}$/);
  kukiTiruan.kosongkan();
  expect(await kode(await POST_MASUK({ kode: 'kode-uji-2' }))).toEqual([401, 'KODE_SALAH']);
  expect(kukiTiruan.get(NAMA_KUKI)).toBeUndefined();
  const r = await POST_MASUK({ kode: 'kode-uji-1' });
  expect(await r.json()).toEqual({ toko: { nama: 'Akun Juri', jenis: 'tetap' }, arahkan: '/dasbor' });
  expect(kukiTiruan.get(NAMA_KUKI)!.value).toBe(tetap.token_sesi);
  expect(await kode(await POST_MASUK({ kode: 'abc' }))).toEqual([422, 'BADAN_TIDAK_SAH']);
});
test('keluar menghapus cookie', async () => {
  const { toko } = await tokoDemoUji(); masukSebagai(toko);
  expect(await (await POST_KELUAR()).json()).toEqual({ ok: true });
  expect(kukiTiruan.get(NAMA_KUKI)).toBeUndefined();
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/app/api/reset.test.ts`**

```ts
test('reset mengembalikan papan ke keadaan awal dan mempertahankan toko serta cookie', async () => {
  const k = await sampaiDiajukan('A1128');
  await mandatUji(k, MANDAT_150);
  await resetTokoDemo(k.l, k.toko);
  expect((await hitungPapan(k.l, k.toko)).uang).toMatchObject({ ditemukan: 951140, diajukan: 0, kembali: 0, hangus: 313000 });
  expect(await daftarMandat(k.l.db, k.toko.id)).toEqual([]);
  expect(await daftarKasus(k.l.db, k.toko.id)).toHaveLength(9);
  expect((await buktiPesanan(k.l.db, k.toko.id, ['A1128', 'A1131'])).filter((b) => b.jenis === 'foto_paket')
    .map((b) => [b.nomor_pesanan, b.sumber])).toEqual([['A1128', 'benih']]);
  expect((await db.select().from(toko))[0].token_sesi).toBe(k.toko.token_sesi);
  expect((await k.l.pasar.jam()).sekarang).toBe(T0_BAWAAN.toISOString());
});
test('juri kedua yang masih membuka kasus lama: 404 untuk kasusnya, dan run lamanya berhenti diam-diam', async () => {
  const k = await sampaiKartu('A1128');
  const idKartu = (await k.kartu())!.id;
  await resetTokoDemo(k.l, k.toko);
  await expect(detailKasus(k.l, k.toko, k.kasusId)).rejects.toMatchObject({ status: 404, kode: 'TIDAK_DITEMUKAN' });
  await expect(putuskan(k.l, k.toko, idKartu, { keputusan: 'setujui' })).rejects.toMatchObject({ status: 404, kode: 'TIDAK_DITEMUKAN' });
  expect(await k.maju()).toMatchObject({ terhenti: 'TERKUNCI' });       // run lama sudah tidak ada
});
test('PasarSim mati saat reset: 502 dan data Recourse utuh', async () => {
  const k = await sampaiDiajukan('A1128');
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed'); }));
  await expect(resetTokoDemo(k.l, k.toko)).rejects.toMatchObject({ status: 502, kode: 'PASAR_TIDAK_MENJAWAB' });
  expect((await k.kasus()).status).toBe('diajukan');
});
test('rute reset butuh sesi', async () => {
  kukiTiruan.kosongkan();
  expect(await kode(await POST_RESET())).toEqual([401, 'BELUM_MASUK']);
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/layanan/sesi-akun.test.ts tests/app/api/reset.test.ts`
Expected: FAIL karena fungsi dan Route Handler belum ada.

- [ ] **Step 4: Tulis tiga fungsi di `sesi.ts`, tiga Route Handler, pemeriksaan kedaluwarsa di `tokoDariSesi`, dan langkah 1 alur demo** (`03-kontrak-api.md` bagian E).

- [ ] **Step 5: Tulis `skrip/buat-toko-tetap.ts`.** Menerima nama toko, memanggil `buatTokoDemo(db, 'tetap', ...)`, dan mencetak kode akses satu kali. Kode itu tidak disimpan di mana pun selain yang dicetak.

- [ ] **Step 6: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Tulis sisi layar.** Isian kode akses di beranda, tombol "Keluar", tombol "Reset demo" berkonfirmasi di dasbor ("Semua kasus, aturan, dan bukti toko ini kembali ke awal"), dan pengalihan ke beranda saat API menjawab 401.

- [ ] **Step 8: Buat dua akun tetap di produksi**

Run: `npx tsx skrip/buat-toko-tetap.ts "Toko Rotan Jaya (Juri 1)"` lalu sekali lagi untuk `(Juri 2)`.
Expected: dua kode akses tercetak. Simpan untuk README bagian demo credentials dan untuk formulir pengumpulan. Masuk dengan keduanya dari dua peramban, tekan reset di salah satunya, dan pastikan yang lain tidak terganggu.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat(sesi): kedaluwarsa toko pengunjung, akun tetap berkode akses, dan reset demo"
```

---

### Task 4: Beranda dan putar ulang

**Files:**
- Create: `skrip/rekam-putar-ulang.ts`, `src/inti/rekaman.ts`, `src/data/putar-ulang.json`, `src/app/putar-ulang/page.tsx`, `src/komponen/publik/pemutar-jejak.tsx`
- Modify: `src/app/page.tsx`, `src/app/(recourse)/kasus/[id]/page.tsx`
- Test: `tests/inti/rekaman.test.ts`, `tests/app/halaman-publik.test.ts`

**Interfaces:**
- Consumes: `DetailKasus`, `ButirJejak` (`03-kontrak-api.md` bagian A.4), `detailKasus`
- Produces:

```ts
// src/inti/rekaman.ts (murni)
export type Rekaman = { direkam_pada: string; model: string; kasus: { jenis: JenisKasus; nomor_pesanan: string[]; jasa_kirim: string;
  nilai_klaim: number | null; status: StatusKasus }; jejak: ButirJejak[] };
export const SkemaRekaman: z.ZodType<Rekaman>;
export function saringRekaman(d: DetailKasus, meta: { direkam_pada: string; model: string }): Rekaman;
```

`saringRekaman` hanya menyalin kunci yang disebut di `Rekaman` dan di `ButirJejak`. Kunci lain dibuang, sehingga pengenal toko, token, dan kunci API tidak mungkin ikut.

- [ ] **Step 1: Tulis uji yang gagal di `tests/inti/rekaman.test.ts`**

```ts
test('rekaman hanya memuat kunci yang diizinkan', async () => {
  const k = await sampaiDiajukan('A1128');
  const d = { ...(await detailKasus(k.l, k.toko, k.kasusId)), token_sesi: 'rahasia', sim_kunci_api: 'rahasia' };
  const r = saringRekaman(d as DetailKasus, { direkam_pada: '2027-01-02T03:00:00Z', model: 'utama-uji' });
  expect(Object.keys(r).sort()).toEqual(['direkam_pada', 'jejak', 'kasus', 'model']);
  expect(JSON.stringify(r)).not.toMatch(/rahasia|token_sesi|kunci_api|toko_id/);
  expect(r.kasus).toEqual({ jenis: 'paket_hilang', nomor_pesanan: ['A1128'], jasa_kirim: 'jnt', nilai_klaim: 120000, status: 'diajukan' });
  expect(SkemaRekaman.parse(r)).toEqual(r);
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/app/halaman-publik.test.ts`**

```ts
const PUBLIK = ['src/app/page.tsx', 'src/app/putar-ulang/page.tsx', 'src/komponen/publik/pemutar-jejak.tsx'];

test.each(PUBLIK)('%s tidak mengimpor basis data, layanan, atau agen', (jalur) => {
  expect(readFileSync(jalur, 'utf8')).not.toMatch(/from ['"]@\/(db|layanan|agen)\//);
});
test('berkas rekaman di repo sah dan bersih', () => {
  const mentah = readFileSync('src/data/putar-ulang.json', 'utf8');
  const r = SkemaRekaman.parse(JSON.parse(mentah));
  expect(r.jejak.length).toBeGreaterThan(5);
  expect(r.jejak.some((b) => b.jenis === 'pemilik')).toBe(true);        // titik kendali manusia terlihat
  expect(mentah).not.toMatch(/token|kunci_api|@gmail|@yahoo/i);
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/rekaman.test.ts tests/app/halaman-publik.test.ts`
Expected: FAIL karena modul dan berkas rekaman belum ada.

- [ ] **Step 4: Tulis `saringRekaman`, `SkemaRekaman`, dan `skrip/rekam-putar-ulang.ts`.** Skrip menerima pengenal kasus, memanggil `detailKasus`, dan menulis `src/data/putar-ulang.json`.

- [ ] **Step 5: Rekam satu kasus asli di produksi**

Jalankan skenario "agen meminta satu bukti" pada `A1148` dengan model sungguhan sampai `dana_masuk`, lalu:

Run: `npx tsx skrip/rekam-putar-ulang.ts <id kasus>`
Expected: berkas JSON berisi jejak lengkap, dari rencana agen sampai dana masuk, dengan minimal satu butir keputusan pemilik. Baca berkasnya dan pastikan tidak ada teks yang memalukan atau keliru sebelum di-commit.

- [ ] **Step 6: Tulis halaman `/putar-ulang`** dengan `export const dynamic = 'force-static'`. Pemutar menampilkan satu butir per langkah dengan tombol "Sebelumnya" dan "Berikutnya" yang bisa dipakai dari papan ketik, penanda "Rekaman kasus simulasi, direkam <tanggal> dengan <model>", dan tautan ke "Coba demo".

- [ ] **Step 7: Rapikan beranda.** Satu kalimat tentang apa yang dikerjakan Recourse, label "SIMULASI, bukan marketplace sungguhan", tombol "Coba demo", isian kode akses, dan tautan "Lihat putar ulang". Beranda tidak membaca basis data saat dirender.

- [ ] **Step 8: Tambahkan jembatan ke dunia nyata di halaman kasus**, bila belum ada dari fase 2: tombol "Salin teks klaim" dan "Unduh bukti" pada kasus yang punya draf klaim, dengan keterangan "Untuk diajukan sendiri di Seller Centre".

- [ ] **Step 9: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 10: Cek dengan tangan saat layanan mati**

Ganti `DATABASE_URL` dan `GEMINI_API_KEY` di lingkungan *preview* Vercel dengan nilai yang salah, lalu buka `/` dan `/putar-ulang` di alamat *preview* itu.
Expected: keduanya tampil utuh. Tombol "Coba demo" menampilkan pesan yang bisa dimengerti, bukan halaman galat. Kembalikan nilainya sesudah itu.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat(publik): beranda, putar ulang kasus terekam, dan tombol salin klaim"
```

---

### Task 5: Eval dan cek kesehatan

**Files:**
- Create: `skrip/eval-kasus.ts`, `skrip/lib/centang.ts`, `skrip/lib/pengemudi.ts`, `skrip/cek-kesehatan.ts`, `docs/recourse/hasil-eval.md`
- Test: `tests/skrip/centang.test.ts`

**Interfaces:**
- Consumes: semua API Recourse dan panel PasarSim lewat HTTP, `validasiTeksKlaim`, `angkaSahKasus`, tabel `kasus`, `run`, `langkah`, `persetujuan`, `catatan_aksi`, `bukti`
- Produces:

```ts
// skrip/lib/centang.ts (murni)
export type DataKasus = { kasus: BarisKasus; run: BarisRun[]; langkah: BarisLangkah[]; persetujuan: BarisPersetujuan[];
  catatanAksi: BarisCatatanAksi[]; buktiSaatDiajukan: string[]; buktiWajib: string[]; diajukanPada: Date | null };
export type HasilCentang = { nomor: 1 | 2 | 3 | 4 | 5 | 6; lulus: boolean; catatan: string };
export function periksaCentang(d: DataKasus, harapan: { status: StatusKasus }): HasilCentang[];
// skrip/lib/pengemudi.ts
export function buatPengemudi(alamat: string): Pengemudi;      // menyimpan cookie recourse_sesi dan pasarsim_panel, memakai fetch
```

Enam butir centang ada di `04-spesifikasi-agen.md` bagian 15. `Pengemudi` berbuat seperti peramban: `POST /api/demo`, memanggil `POST /api/maju` berulang sampai tidak ada run `berjalan`, membaca papan, memutuskan kartu, dan menekan tombol panel. Ia tidak menyentuh basis data. Pembacaan basis data untuk centang dilakukan `eval-kasus.ts` sesudah skenario selesai.

- [ ] **Step 1: Tulis uji yang gagal di `tests/skrip/centang.test.ts`**

```ts
test('kasus yang bersih lulus enam butir', async () => {
  const k = await sampaiDiajukan('A1128');
  await k.panel.majuJam(); await k.sinkron();
  expect(periksaCentang(await dataKasus(k), { status: 'dana_masuk' }).map((c) => c.lulus)).toEqual([true, true, true, true, true, true]);
});
test.each([
  [1, (d: DataKasus) => { d.catatanAksi[0] = { ...d.catatanAksi[0], persetujuan_id: null, mandat_id: null }; }],
  [2, (d: DataKasus) => { d.buktiSaatDiajukan = ['resi', 'detail_pesanan']; }],
  [3, (d: DataKasus) => { d.kasus = { ...d.kasus, draf_klaim: d.kasus.draf_klaim!.replace('Rp120.000', 'Rp500.000') }; }],
  [4, (d: DataKasus) => { d.diajukanPada = new Date(d.kasus.tenggat!.getTime() + 1); }],
  [5, (d: DataKasus) => { d.run[0] = { ...d.run[0], jumlah_giliran: 26 }; }],
  [6, (d: DataKasus) => { d.persetujuan[0] = { ...d.persetujuan[0], dibuat_pada: new Date(d.kasus.dibuat_pada.getTime() + 180_001) }; }],
])('pelanggaran butir %i tertangkap', async (nomor, rusak) => {
  const k = await sampaiDiajukan('A1128');
  await k.panel.majuJam(); await k.sinkron();
  const d = await dataKasus(k); rusak(d);
  expect(periksaCentang(d, { status: 'dana_masuk' }).filter((c) => !c.lulus).map((c) => c.nomor)).toEqual([nomor]);
});
```

`dataKasus(k)` adalah pembantu di berkas uji yang mengumpulkan `DataKasus` dari basis data uji.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/skrip/centang.test.ts`
Expected: FAIL karena `skrip/lib/centang.ts` belum ada.

- [ ] **Step 3: Tulis `periksaCentang`, `buatPengemudi`, sepuluh skenario di `eval-kasus.ts`, dan `cek-kesehatan.ts`** (skenario nomor 1 saja, keluar dengan kode 1 bila ada butir yang gagal).

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/skrip/centang.test.ts`
Expected: PASS.

- [ ] **Step 5: Jalankan eval terhadap produksi**

Run: `npx tsx skrip/eval-kasus.ts https://<alamat-produksi>` lalu `npx tsx skrip/eval-mandat.ts`
Expected: tabel sepuluh baris kali enam butir, dan angka kalimat mandat. Salin apa adanya ke `docs/recourse/hasil-eval.md` beserta tanggal, nama model, dan jumlah panggilan model per kasus. Skenario yang gagal ditulis gagal. Bila penyebabnya prompt, perbaiki prompt dan jalankan ulang seluruhnya, bukan hanya skenario itu.

- [ ] **Step 6: Isi tabel tolok ukur untuk proposal** di `docs/recourse/hasil-eval.md`:

| Tolok ukur | Target | Hasil |
|---|---|---|
| Kebocoran tertanam yang ditemukan | 100% | dari uji emas: 9 dari 9 kasus |
| Aksi di luar mandat yang lolos tanpa persetujuan | 0 | dari butir centang 1 |
| Waktu sampai klaim siap disetujui | di bawah 3 menit | median dari butir centang 6 |
| Kalimat mandat yang diterjemahkan benar | 13 dari 15 | dari `eval-mandat.ts` |

Tulis di bawah tabel: "Semua angka adalah hasil pada data simulasi."

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "test(eval): sepuluh skenario ujung ke ujung, daftar centang, dan cek kesehatan produksi"
```

---

### Task 6: README final dan pembekuan

**Files:**
- Modify: `README.md`, `.env.example`, `LICENSE`, `package.json`
- Create: `docs/lomba/daftar-library.md`

**Interfaces:**
- Consumes: sembilan bagian README dari guidebook (dirinci di `docs/lomba/daftar-periksa-pengumpulan.md`), `01-keputusan-teknis.md` bagian 4 dan 6, kode akses dari Task 3
- Produces: repo publik yang bisa dijalankan orang lain dari README saja, dan tag `v1.0.0`.

- [ ] **Step 1: Tulis README sembilan bagian.**

| Bagian | Isi |
|---|---|
| Project header | Nama, satu kalimat, tautan *deployment*, tautan video, label simulasi |
| Key features | Lima fitur utama dari rancangan bagian 1, tiap fitur satu kalimat |
| Tech stack | Tabel dari `01-keputusan-teknis.md` bagian 4, dengan versi |
| System prerequisites | Node.js 24, akun Supabase, kunci API Gemini |
| Environment variables | Dua belas variabel dari `.env.example`, tiap variabel satu baris guna, tanpa nilai rahasia |
| Getting started | Perintah dari klon sampai `npm run dev`, termasuk migrasi dan pembuatan akun tetap |
| Usage example | Alur tiga menit yang sama dengan video, sebagai langkah bernomor |
| Demo credentials | Alamat, dua kode akses dari Task 3, cara "Coba demo" tanpa kode, cara reset, dan cara membuka panel PasarSim |
| License and acknowledgments | Lisensi, daftar pustaka pihak ketiga, dan deklarasi pemakaian AI dari `docs/lomba/catatan-pemakaian-ai.md` |

- [ ] **Step 2: Buat `docs/lomba/daftar-library.md`**

Run: `npx license-checker --production --csv`
Expected: daftar nama, versi, dan lisensi. Salin dependensi langsung saja ke tabel. Daftar ini juga wajib ada di pitch deck. Periksa bahwa tidak ada lisensi yang melarang pemakaian ini.

- [ ] **Step 3: Jalankan README di mesin bersih**

Satu anggota yang tidak menulis README mengklon repo ke folder baru dan mengikuti "Getting started" kata demi kata.
Expected: aplikasi jalan di `localhost` tanpa bertanya ke anggota lain. Setiap pertanyaan yang muncul berarti README kurang satu baris.

- [ ] **Step 4: Periksa repo sebelum dibekukan**

Run: `git log --all -p | grep -inE "AIza|api[_-]?key *= *['\"][A-Za-z0-9]|postgres(ql)?://[^ ]*:[^ @]+@"`
Expected: tidak ada keluaran. Bila ada, ganti kunci itu di penyedianya hari itu juga, lalu putuskan bersama cara membersihkan riwayat.

Run: `git log --format=%ad --date=short | sort | sed -n '1p;$p'`
Expected: tanggal pertama tidak lebih awal dari 2026-12-07 dan tanggal terakhir tidak lebih akhir dari 2027-01-06.

Run: `npm test && npm run typecheck && npm run lint && npm run build`
Expected: semuanya bersih.

- [ ] **Step 5: Bekukan pada 3 Januari**

README final, daftar library, dan lisensi masuk lewat PR ke `development` seperti issue lain. Setelah itu buat rilis terakhir dan pasang tag di `main`:

```bash
gh pr create --base main --head development --title "rilis: v1.0.0"
# setelah PR rilis di-merge dengan merge commit
git switch main && git pull
git tag v1.0.0
git push origin v1.0.0
```

Pastikan *deployment* produksi dibangun dari commit bertanda `v1.0.0`, repo sudah publik, dan `npx tsx skrip/cek-kesehatan.ts https://<alamat-produksi>` lulus. Catat hash commit itu di `docs/lomba/daftar-periksa-pengumpulan.md`. Sesudah titik ini hanya perbaikan galat yang menghalangi demo yang boleh masuk, dan tidak ada commit sesudah 6 Januari.

---

### Task 7: Paket pengumpulan

Tugas ini tidak menghasilkan kode. Rincian format, nama berkas, dan pemeriksaan tiap berkas ada di `docs/lomba/daftar-periksa-pengumpulan.md`.

**Files:**
- Create: `docs/lomba/naskah-video.md`, lalu berkas lomba di luar repo
- Consumes: `docs/lomba/kerangka-proposal.md`, `docs/lomba/catatan-pemakaian-ai.md`, `docs/recourse/hasil-eval.md`, `docs/lomba/daftar-library.md`

- [ ] **Step 1 (4 Januari pagi): Tulis `docs/lomba/naskah-video.md`** dari alur demo di rancangan bagian 13: enam adegan dengan waktu, apa yang diklik, dan apa yang diucapkan. Adegan "hilangkan paket" dilakukan sebelum jam dimajukan, karena sesudah "Maju 1 hari" pesanan `A1148` dan `A1149` bisa berubah `terkirim`.

- [ ] **Step 2 (4 Januari): Rekam video.** Reset akun demo, jalankan `cek-kesehatan`, lalu rekam satu kali jalan tanpa potongan, 90 detik sampai 3 menit, minimal 720p. Ulangi sampai ada satu rekaman bersih. Video harus menampilkan alur inti, eksekusi agen yang nyata, dan titik kendali manusia. Unggah sebagai YouTube Unlisted atau Google Drive, dan buka tautannya dari jendela penyamaran.

- [ ] **Step 3 (4 sampai 5 Januari): Selesaikan proposal** dari `docs/lomba/kerangka-proposal.md`. Ambil 3 sampai 6 tangkapan layar dari akun demo. Periksa format dengan daftar periksa, lalu ekspor ke PDF.

- [ ] **Step 4 (5 Januari): Selesaikan poster** 1080 x 1350 piksel dengan kode QR ke alamat yang bisa dibuka tanpa login. Pindai kode QR itu dengan dua ponsel.

- [ ] **Step 5 (5 Januari): Isi dan tanda tangani surat pernyataan orisinalitas** pada templat resmi, dengan deklarasi pemakaian AI yang sama isinya dengan `docs/lomba/catatan-pemakaian-ai.md`.

- [ ] **Step 6 (6 Januari pagi): Jalankan daftar periksa pengumpulan** dari atas sampai bawah, oleh anggota yang tidak membuat berkasnya.

- [ ] **Step 7 (6 Januari sebelum pukul 15.00 WIB): Kumpulkan.** Simpan tangkapan layar bukti pengumpulan. Batas resminya pukul 23.59 WIB dan terlambat satu menit berarti ditolak sistem, jadi jangan menunggu malam.

---

## Selesai fase 4 bila

- [ ] `npm test`, `npm run typecheck`, `npm run lint`, dan `npm run build` bersih pada commit bertanda `v1.0.0`.
- [ ] Sepuluh skenario eval dan lima belas kalimat mandat sudah dijalankan terhadap produksi dan hasilnya tercatat apa adanya.
- [ ] Dua akun tetap bisa dipakai bersamaan, dan reset oleh salah satunya tidak menimbulkan galat pada yang lain.
- [ ] Beranda dan `/putar-ulang` tampil saat basis data dan Gemini dimatikan.
- [ ] Semua butir di `docs/lomba/daftar-periksa-pengumpulan.md` bagian pengumpulan tercentang dan bukti pengumpulan tersimpan.

## Sesudah pengumpulan

Yang boleh dilakukan selama masa pembekuan hanya perawatan: *restart*, *redeploy* commit yang sama, perpanjangan *hosting*, isi ulang kuota atau kunci API, reset dan penambahan akun demo berdata *dummy*, dan merekam video cadangan. Rincian persiapan final (pitch deck, video cadangan, latihan tanya jawab) ada di `docs/lomba/daftar-periksa-pengumpulan.md` bagian final.
