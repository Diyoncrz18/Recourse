# Recourse: Model Data

- Dokumen induk: `../2026-12-09-ide-a-rancangan.md` bagian 6, 7, 8, dan 9
- Dokumen saudara: `01-keputusan-teknis.md` (konvensi), `03-kontrak-api.md`, `04-spesifikasi-agen.md`
- Disusun: 9 Desember 2026, dengan bantuan AI
- Status: **draf untuk ditinjau tim**

Dokumen ini menetapkan tabel, kolom, status, dan data benih. Nama tabel mengikuti rancangan bagian 9 dan tidak ada tabel di luar daftar itu.

## 1. Aturan umum

- **Kunci utama.** `uuid` dengan bawaan `gen_random_uuid()`, kecuali tabel yang hanya ditambah (`langkah`, `catatan_aksi`, `sim_pelacakan`, `sim_pencairan`) yang memakai `bigint` identitas supaya urutannya jelas.
- **Waktu.** Semua kolom waktu bertipe `timestamptz`. Tanda **[sim]** berarti jam simulasi, **[nyata]** berarti jam dinding.
- **Uang.** `integer` rupiah. Berat memakai `integer` gram.
- **Kolom pilihan.** Bertipe `text` dengan `.$type<...>()` di Drizzle. Daftar nilainya didefinisikan satu kali di `src/bersama/nilai.ts` sebagai larik `as const`, lalu dipakai oleh TypeScript dan Zod. Alasannya: menambah nilai status tidak butuh migrasi.
- **Kepemilikan.** Setiap tabel Recourse yang berisi data toko punya `toko_id` dengan `ON DELETE CASCADE`. Menghapus toko pengunjung menghapus seluruh datanya.
- **Larik.** Kolom daftar pendek (nomor pesanan, jenis bukti) memakai `text[]`.

## 2. Daftar nilai

| Nama di `nilai.ts` | Nilai |
|---|---|
| `JENIS_KASUS` | `paket_hilang`, `retur`, `selisih_berat` |
| `STATUS_KASUS` | `terbuka`, `diajukan`, `ditawar_sebagian`, `ditolak`, `banding`, `disetujui`, `dana_masuk`, `ditutup`, `diabaikan`, `hangus`, `ditanggapi`, `lolos_otomatis` |
| `STATUS_KASUS_AKHIR` | `dana_masuk`, `ditutup`, `diabaikan`, `hangus`, `ditanggapi`, `lolos_otomatis` |
| `STATUS_RUN` | `berjalan`, `menunggu_manusia`, `menunggu_pihak_luar`, `selesai`, `gagal` |
| `JENIS_LANGKAH` | `pengantar`, `model`, `hasil_alat`, `catatan` |
| `STATUS_HASIL` | `ok`, `galat`, `ditolak_pelaksana`, `ditolak_pemilik`, `pertanyaan_pemilik` |
| `JENIS_PERSETUJUAN` | `izin`, `permintaan_bukti` |
| `STATUS_PERSETUJUAN` | `menunggu`, `disetujui`, `diubah`, `ditolak`, `ditanyakan`, `dipenuhi`, `tidak_tersedia`, `kedaluwarsa` |
| `AKSI_MANDAT` | `ajukan_klaim`, `terima_kompensasi_sebagian`, `tutup_kasus_tanpa_hasil` |
| `KEPUTUSAN_MANDAT` | `jalankan_sendiri`, `wajib_izin`, `abaikan` |
| `STATUS_MANDAT` | `draf`, `aktif`, `nonaktif` |
| `JENIS_BUKTI` | `resi`, `detail_pesanan`, `foto_paket`, `video_kemas`, `foto_timbangan`, `foto_pembeli` |
| `SUMBER_BUKTI` | `unggahan`, `contoh`, `benih`, `sistem`, `pasarsim` |
| `JENIS_TOKO` | `tetap`, `pengunjung` |
| `LABEL_SUMBER` | `resmi`, `sekunder`, `asumsi` |
| `JASA_KIRIM` | `bluebird`, `grab_sameday`, `jnt`, `jnt_cargo`, `sicepat`, `anteraja`, `gosend`, `spx`, `jne`, `ninja`, `indopaket`, `id_express`, `sentral_cargo`, `pos_aja` |

Daftar nilai sisi simulator ada di bagian 5.

**Nilai yang tidak dipakai.** Fitur selisih berat dipotong pada 16 Desember 2026 (#22). Nilai `selisih_berat`, jenis bukti `foto_timbangan`, kolom `toleransi_berat_gram`, dan rumus `selisih_berat` di bagian 4 dibiarkan karena sudah ada di kode dan migrasi. Jangan menulis detektor, alat, mandat, atau cabang klaim untuknya.

## 3. Tabel Recourse

### 3.1 `toko`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | uuid, PK | |
| `nama` | text, wajib | Toko demo bernama "Toko Rotan Jaya" |
| `jenis` | text, wajib | `JENIS_TOKO` |
| `token_sesi` | text, wajib, unik | 64 karakter heksadesimal acak. Isi cookie `recourse_sesi` |
| `kode_akses_hash` | text, unik, boleh kosong | SHA-256 heks dari kode akses. Hanya toko `tetap` |
| `sim_toko_id` | uuid, wajib, unik | Pengenal toko di PasarSim |
| `sim_kunci_api` | text, wajib | Kunci API seller. Disimpan apa adanya karena hanya membuka toko simulasi. Untuk marketplace asli wajib dienkripsi |
| `sim_url_panel` | text, wajib | Tautan masuk panel PasarSim milik toko ini |
| `dibuat_pada` | timestamptz [nyata], bawaan `now()` | |
| `kedaluwarsa_pada` | timestamptz [nyata], boleh kosong | Toko `pengunjung`: `dibuat_pada` + 24 jam |

### 3.2 `aturan_klaim`

Satu-satunya tabel yang dibaca kedua sisi. Tidak punya `toko_id`.

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | integer identitas, PK | |
| `jasa_kirim` | text, wajib | Kode `JASA_KIRIM`, atau `*` untuk semua |
| `jenis` | text, wajib | `JENIS_KASUS` |
| `tenggat_hari` | integer, wajib, lebih dari 0 | |
| `tenggat_hari_berasuransi` | integer, boleh kosong | Hanya `pos_aja` |
| `ambang_macet_hari` | integer, boleh kosong | Wajib untuk `paket_hilang` |
| `pengali_ongkir` | integer, boleh kosong | 10 |
| `plafon_tanpa_asuransi` | integer, boleh kosong | 1000000 |
| `plafon_dengan_asuransi` | integer, boleh kosong | 100000000 |
| `toleransi_berat_gram` | integer, boleh kosong | Hanya `selisih_berat` |
| `bukti_wajib` | text[], wajib, bawaan `{}` | Nilai `JENIS_BUKTI` |
| `bukti_pilihan` | text[], wajib, bawaan `{}` | |
| `sumber` | text, wajib | Nama sumber dan tahunnya |
| `url_sumber` | text, boleh kosong | |
| `label_sumber` | text, wajib | `LABEL_SUMBER` |
| `dicek_pada` | date, boleh kosong | Diisi saat tim mengecek ke sumber resmi platform |

Batasan: unik `(jasa_kirim, jenis)`. CHECK `ambang_macet_hari IS NULL OR ambang_macet_hari < tenggat_hari`. CHECK `tenggat_hari_berasuransi IS NULL OR ambang_macet_hari IS NULL OR ambang_macet_hari < tenggat_hari_berasuransi`.

Tenggat paket hilang dihitung sejak paket dikirim, sedangkan ambang macet dihitung sejak estimasi tiba. Karena itu batasan di atas tidak menjamin kasus terdeteksi sebelum tenggat. Kasus yang terdeteksi setelah tenggat dibuka dengan `status_awal = 'hangus'` (`04-spesifikasi-agen.md` bagian 12).

Pencarian aturan: cari baris `(jasa_kirim, jenis)` yang persis. Bila tidak ada, pakai baris `('*', jenis)`. Bila tetap tidak ada, kembalikan `null` dan kasus tidak dibuka.

### 3.3 `kasus`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | uuid, PK | |
| `toko_id` | uuid, FK `toko`, wajib | |
| `jenis` | text, wajib | `JENIS_KASUS` |
| `kunci_sumber` | text, wajib | Kunci idempotensi dari detektor, lihat di bawah |
| `nomor_pesanan` | text[], wajib | Selalu satu nomor |
| `jasa_kirim` | text, wajib | |
| `nilai_klaim` | integer, boleh kosong | Kosong untuk `retur` |
| `rincian_nilai` | jsonb, boleh kosong | Bentuk di bagian 4 |
| `waktu_acuan` | timestamptz [sim], wajib | Titik awal hitungan tenggat |
| `tenggat` | timestamptz [sim], boleh kosong | Tenggat aksi berikutnya. Kosong bila tidak ada, misalnya saat menunggu keputusan |
| `status` | text, wajib | `STATUS_KASUS` |
| `id_retur_sim` | text, boleh kosong | Hanya `retur` |
| `id_klaim_sim` | text, boleh kosong | Diisi saat klaim diajukan |
| `draf_klaim` | text, boleh kosong | Teks terakhir dari `susun_klaim` |
| `diajukan_pada` | timestamptz [sim], boleh kosong | |
| `nilai_ditawarkan` | integer, boleh kosong | Diisi saat pasar menawar sebagian |
| `ditolak_pada` | timestamptz [sim], boleh kosong | |
| `nilai_kembali` | integer, boleh kosong | Jumlah baris ganti rugi yang benar-benar ada di pencairan |
| `hasil_retur` | text, boleh kosong | `terima` atau `tolak` |
| `alasan_tutup` | text, boleh kosong | |
| `dibuka_pada` | timestamptz [sim], wajib | Jam simulasi saat detektor menemukan |
| `ditutup_pada` | timestamptz [sim], boleh kosong | |
| `dibuat_pada` | timestamptz [nyata], bawaan `now()` | |

Batasan dan indeks: unik `(toko_id, kunci_sumber)`, indeks `(toko_id, status)`.

Bentuk `kunci_sumber`:
- Paket hilang: `paket_hilang:<nomor_pesanan>`
- Retur: `retur:<id_retur_sim>`

### 3.4 `run`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | uuid, PK | |
| `kasus_id` | uuid, FK `kasus`, wajib | |
| `toko_id` | uuid, FK `toko`, wajib | Disalin supaya penyaringan per toko tidak perlu join |
| `status` | text, wajib | `STATUS_RUN` |
| `alasan_akhir` | text, boleh kosong | `DANA_MASUK`, `DITUTUP`, `DIABAIKAN`, `RETUR_DITANGGAPI`, `TENGGAT_LEWAT`, `DIHENTIKAN_PEMILIK`, `BATAS_LANGKAH`, `GALAT_MODEL` |
| `model` | text, wajib | ID model yang dipakai giliran pertama |
| `jumlah_giliran` | integer, wajib, bawaan 0 | Jumlah giliran model. Batasnya 25 |
| `galat_beruntun` | integer, wajib, bawaan 0 | Direset ke 0 setiap giliran berhasil |
| `rencana` | jsonb, boleh kosong | Rencana terkini, bentuk di bagian 4 |
| `dikunci_sampai` | timestamptz [nyata], boleh kosong | Kunci sewa |
| `dikunci_oleh` | text, boleh kosong | Token acak pemegang kunci |
| `dibuat_pada`, `diperbarui_pada` | timestamptz [nyata] | |

Batasan dan indeks: indeks unik parsial pada `(kasus_id)` dengan syarat `status IN ('berjalan','menunggu_manusia','menunggu_pihak_luar')`, sehingga satu kasus paling banyak punya satu run yang hidup. Indeks `(toko_id, status, dibuat_pada)`.

### 3.5 `langkah`

Hanya ditambah, tidak pernah diubah atau dihapus oleh kode aplikasi.

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | bigint identitas, PK | |
| `run_id` | uuid, FK `run`, wajib | |
| `nomor` | integer, wajib | Urutan dalam run, mulai 1 |
| `jenis` | text, wajib | `JENIS_LANGKAH` |
| `giliran` | integer, wajib | 0 untuk `pengantar`. Untuk `model` dan `hasil_alat`: nomor giliran model yang bersangkutan |
| `isi` | jsonb, boleh kosong | Untuk `pengantar` dan `model`: pesan berformat OpenAI (`src/bersama/pesan-model.ts`), disimpan utuh |
| `indeks_panggilan` | integer, boleh kosong | Untuk `hasil_alat` dan `catatan` gerbang: urutan pemanggilan di dalam giliran model, mulai 0 |
| `id_panggilan` | text, boleh kosong | `tool_calls[].id` di pesan asisten. Bila penyedianya tidak mengirim id, klien yang mengisinya |
| `nama_alat` | text, boleh kosong | |
| `argumen` | jsonb, boleh kosong | Argumen akhir yang benar-benar dijalankan, sesudah perubahan pemilik bila ada |
| `status_hasil` | text, boleh kosong | `STATUS_HASIL` |
| `hasil` | jsonb, boleh kosong | Jawaban alat. Dikirim ke model sebagai isi pesan `tool` |
| `gerbang` | jsonb, boleh kosong | Keputusan gerbang untuk alat berpagar. Diisi pada langkah `catatan` yang ditulis saat gerbang memutuskan |
| `meta` | jsonb, boleh kosong | Model, token, durasi |
| `dibuat_pada` | timestamptz [nyata], bawaan `now()` | |

Batasan dan indeks: unik `(run_id, nomor)`. Indeks unik parsial `(run_id, giliran, indeks_panggilan)` dengan syarat `jenis = 'hasil_alat'`, sehingga satu pemanggilan tidak bisa dijawab dua kali. Indeks `(jenis, dibuat_pada)` untuk menghitung panggilan LLM harian.

### 3.6 `persetujuan`

Menyimpan kartu izin dan permintaan bukti.

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | uuid, PK | |
| `toko_id`, `kasus_id`, `run_id` | uuid, FK, wajib | |
| `giliran`, `indeks_panggilan` | integer, wajib | Menunjuk pemanggilan alat yang sedang menunggu |
| `jenis` | text, wajib | `JENIS_PERSETUJUAN` |
| `aksi` | text, wajib | Nama alat: salah satu alat berpagar, atau `minta_bukti` |
| `argumen` | jsonb, wajib | Argumen usulan agen |
| `kartu` | jsonb, wajib | Isi kartu saat dibuat, bentuk di bagian 4 |
| `alasan_gerbang` | text, wajib | Kode alasan dari gerbang, atau `PERMINTAAN_BUKTI` |
| `status` | text, wajib | `STATUS_PERSETUJUAN` |
| `argumen_akhir` | jsonb, boleh kosong | Diisi bila pemilik mengubah |
| `alasan_pemilik` | text, boleh kosong | |
| `pertanyaan` | text, boleh kosong | Untuk pilihan "tanya agen" |
| `dibuat_pada`, `diputuskan_pada` | timestamptz [nyata] | |

Batasan dan indeks: indeks unik parsial `(run_id)` dengan syarat `status = 'menunggu'`. Indeks `(toko_id, status)`.

### 3.7 `mandat`

Baris mandat tidak pernah diubah isinya. Mengganti aturan berarti mematikan yang lama dan membuat yang baru, sehingga riwayat tersimpan dengan sendirinya.

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | uuid, PK | |
| `toko_id` | uuid, FK, wajib | |
| `nomor` | integer, wajib | Urut per toko, dipakai di tulisan "mandat no. 1" |
| `teks_asli` | text, wajib | Kalimat pemilik |
| `jenis_kasus` | text[], wajib | Hanya `paket_hilang` |
| `aksi_agen` | text, wajib | `AKSI_MANDAT` |
| `syarat` | jsonb, wajib | `{ nilai_min?, nilai_maks?, persen_min? }` |
| `keputusan` | text, wajib | `KEPUTUSAN_MANDAT` |
| `status` | text, wajib | `STATUS_MANDAT` |
| `hasil_uji` | jsonb, wajib | Hasil uji pada kasus lama saat draf dibuat |
| `asal` | text, wajib | `pemilik` atau `koreksi` |
| `asal_persetujuan_id` | uuid, boleh kosong | Bila berasal dari koreksi |
| `dibuat_pada`, `diaktifkan_pada`, `dinonaktifkan_pada` | timestamptz [nyata] | |

Batasan dan indeks: unik `(toko_id, nomor)`, indeks `(toko_id, status)`.

### 3.8 `catatan_aksi`

Hanya ditambah. Modul `repo` untuk tabel ini hanya mengekspor fungsi tambah dan baca. Satu-satunya penghapusan adalah ikut terhapus saat toko pengunjung dihapus.

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | bigint identitas, PK | |
| `toko_id`, `kasus_id`, `run_id` | uuid, FK, wajib | |
| `aksi` | text, wajib | Nama alat berpagar |
| `argumen_akhir` | jsonb, wajib | |
| `keputusan` | text, wajib | `dijalankan`, `ditolak_pemilik`, atau `diabaikan_mandat` |
| `diputuskan_oleh` | text, wajib | `pemilik` atau `mandat` |
| `mandat_id` | uuid, boleh kosong | |
| `persetujuan_id` | uuid, boleh kosong | |
| `hasil` | jsonb, boleh kosong | Ringkasan hasil, misalnya `id_klaim` |
| `waktu` | timestamptz [nyata], bawaan `now()` | |
| `waktu_sim` | timestamptz [sim], wajib | |

### 3.9 `bukti`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | uuid, PK | |
| `toko_id` | uuid, FK, wajib | |
| `nomor_pesanan` | text, wajib | |
| `jenis` | text, wajib | `JENIS_BUKTI` |
| `nama_berkas` | text, wajib | |
| `tipe_mime` | text, wajib | `image/jpeg`, `image/png`, `image/webp`, atau `application/json` |
| `ukuran_byte` | integer, wajib | |
| `isi` | bytea, boleh kosong | Unggahan dan bukti buatan sistem |
| `aset_statis` | text, boleh kosong | Jalur di `public/`, misalnya `/contoh/paket-1.jpg` |
| `sumber` | text, wajib | `SUMBER_BUKTI` |
| `catatan_periksa` | jsonb, boleh kosong | Hasil `periksa_foto`, bentuk di bagian 4 |
| `dibuat_pada` | timestamptz [nyata], bawaan `now()` | |

Batasan dan indeks: CHECK tepat satu dari `isi` dan `aset_statis` yang terisi. Indeks `(toko_id, nomor_pesanan)`.

Bukti melekat pada nomor pesanan. Sebuah bukti dianggap terlampir pada kasus bila `nomor_pesanan`-nya termasuk dalam `kasus.nomor_pesanan`. Bukti `resi` dan `detail_pesanan` dibuat kode saat kasus dibuka: isinya JSON dari data pesanan, `sumber = 'sistem'`.

## 4. Bentuk kolom jsonb

```ts
// kasus.rincian_nilai
type RincianNilai = {
  rumus: 'tanpa_asuransi' | 'dengan_asuransi' | 'selisih_berat';
  nilai: number;
  ongkir?: number; harga_barang?: number; pengali_ongkir?: number; plafon?: number;
  pembatas?: 'pengali_ongkir' | 'harga_barang' | 'plafon';
  per_pesanan?: { nomor: string; berat_produk_gram: number; berat_ditagih_gram: number;
                  biaya_ditagih: number; biaya_seharusnya: number; selisih: number }[];
};

// run.rencana
type Rencana = { teks: string; selesai: boolean }[];

// langkah.gerbang
type CatatanGerbang = { hasil: 'jalankan' | 'minta_izin' | 'tolak' | 'abaikan'; alasan?: string; mandat_id?: string };

// langkah.meta
type MetaLangkah = { model?: string; token_masuk?: number; token_keluar?: number; durasi_ms?: number };

// persetujuan.kartu
type Kartu = {
  judul: string;
  sekarang: string[];            // kolom kiri kartu perbandingan
  jika_disetujui: string[];      // kolom kanan
  rumus?: string;
  bukti: { jenis: string; wajib: boolean; ada: boolean; meragukan: boolean; catatan?: string }[];
  teks_klaim?: string;
  alasan_agen: string;
};

// mandat.syarat dan mandat.hasil_uji
type Syarat = { nilai_min?: number; nilai_maks?: number; persen_min?: number };
type HasilUjiMandat = { jendela_hari: 30; jumlah_kasus: number; jumlah_cocok: number; nilai_cocok: number };

// bukti.catatan_periksa
type CatatanPeriksa = { pertanyaan: string; jawaban: string; meragukan: boolean;
                        alasan_ragu: string | null; model: string; diperiksa_pada: string };
```

## 5. Tabel PasarSim

Semua berawalan `sim_` dan hanya disentuh kode di `src/sim/`.

| Tabel | Kolom |
|---|---|
| `sim_toko` | `id` uuid PK, `nama` text, `kunci_api_hash` text unik, `token_panel` text unik, `url_webhook` text, `benih` integer, `dibuat_pada` [nyata] |
| `sim_jam` | `sim_toko_id` uuid PK dan FK, `sekarang` timestamptz [sim] |
| `sim_pesanan` | `id` uuid PK, `sim_toko_id` FK, `nomor` text, `dibuat_pada` [sim], `nama_produk` text, `harga_barang` integer, `ongkir` integer, `jasa_kirim` text, `berasuransi` boolean, `resi` text, `status` text, `dikirim_pada` [sim], `estimasi_tiba` [sim], `macet` boolean bawaan false, `berat_produk_gram` integer, `berat_ditagih_gram` integer. Unik `(sim_toko_id, nomor)` |
| `sim_pelacakan` | `id` bigint identitas PK, `sim_pesanan_id` FK, `waktu` [sim], `kode` text, `lokasi` text, `keterangan` text. Indeks `(sim_pesanan_id, waktu)` |
| `sim_pencairan` | `id` bigint identitas PK, `sim_toko_id` FK, `nomor_pesanan` text boleh kosong, `jenis` text, `jumlah` integer bertanda, `keterangan` text, `dicatat_pada` [sim], `id_klaim` uuid boleh kosong. Indeks `(sim_toko_id, nomor_pesanan)` |
| `sim_retur` | `id` uuid PK, `sim_toko_id` FK, `nomor_pesanan` text, `alasan` text, `foto` text[], `status` text, `dibuat_pada` [sim], `tenggat` [sim], `ditanggapi_pada` [sim] boleh kosong, `alasan_tanggapan` text boleh kosong |
| `sim_klaim` | `id` uuid PK, `sim_toko_id` FK, `kunci_idempotensi` text, `jenis` text, `nomor_pesanan` text[], `nilai_diminta` integer, `teks` text, `bukti` jsonb, `diajukan_pada` [sim], `status` text, `nilai_disetujui` integer boleh kosong, `alasan_keputusan` text boleh kosong, `diputuskan_pada` [sim] boleh kosong, `status_banding` text bawaan `tidak_ada`, `teks_banding` text boleh kosong. Unik `(sim_toko_id, kunci_idempotensi)` |

Semua FK ke `sim_toko` memakai `ON DELETE CASCADE`.

| Daftar nilai simulator | Nilai |
|---|---|
| `sim_pesanan.status` | `dikirim`, `terkirim`, `hilang` |
| `sim_pelacakan.kode` | `dijemput`, `transit`, `tiba_di_gudang`, `diantar`, `terkirim`, `hilang` |
| `sim_pencairan.jenis` | `penjualan`, `biaya_admin`, `biaya_logistik`, `ganti_rugi`, `pengembalian_dana` |
| `sim_retur.status` | `menunggu`, `diterima`, `ditolak`, `diterima_otomatis` |
| `sim_klaim.status` | `menunggu`, `disetujui`, `ditawar_sebagian`, `ditolak`, `dibatalkan` |
| `sim_klaim.status_banding` | `tidak_ada`, `menunggu`, `dikabulkan`, `ditolak` |

`sim_klaim.bukti` berbentuk `{ jenis: string; nama: string }[]`. Simulator hanya memeriksa jenisnya, tidak menerima berkasnya.

## 6. Data benih

### 6.1 Tabel aturan klaim

Diisi oleh skrip `skrip/benih-aturan.ts` dari `src/bersama/aturan-benih.ts`. Semua baris `paket_hilang` memakai `plafon_dengan_asuransi = 100000000`, `bukti_wajib = {resi, detail_pesanan, foto_paket}`, dan `bukti_pilihan = {video_kemas}`. Kecuali disebut di kolom "Beda rumus", barisnya juga memakai `pengali_ongkir = 10` dan `plafon_tanpa_asuransi = 1000000`.

| `jasa_kirim` | `tenggat_hari` | `tenggat_hari_berasuransi` | `ambang_macet_hari` | Beda rumus | `label_sumber` |
|---|---|---|---|---|---|
| `bluebird`, `grab_sameday` | 3 | | 1 | | `resmi` |
| `gosend` | 7 | | 3 | `pengali_ongkir` kosong, `plafon_tanpa_asuransi = 10000000` | `resmi` |
| `jnt` | 7 | | 3 | | `asumsi` |
| `sicepat`, `anteraja` | 14 | | 3 | | `resmi` |
| `ninja` | 14 | | 5 | | `asumsi` |
| `spx` | 15 | | 3 | | `resmi` |
| `jnt_cargo` | 15 | | 3 | `plafon_tanpa_asuransi = 2000000` | `resmi` |
| `indopaket`, `id_express`, `sentral_cargo` | 15 | | 5 | | `resmi` |
| `jne` | 14 | | 5 | | `resmi` |
| `pos_aja` | 90 | 45 | 7 | | `resmi` |

Sumber baris `resmi`: Pusat Edukasi Penjual Shopee, "Aturan & Prosedur Klaim Barang Rusak/Hilang", diperbarui 15 Desember 2026, https://seller.shopee.co.id/edu/article/17986, dibaca ulang 16 Desember 2026. Versi 27 November yang dibaca 13 Desember dicatat dengan tenggat JNE 30 hari, sedangkan versi ini menulis 14 hari. Sebelas baris `resmi` lain tidak berubah. `plafon_dengan_asuransi` di keempat belas baris berasal dari "Tentang Asuransi Pengiriman Shopee", https://seller.shopee.co.id/edu/article/17345, yang menulis pertanggungan paling banyak Rp100.000.000 untuk jasa kirim yang didukung Shopee. Halaman itu diperbarui 14 Desember 2026 dan dibaca ulang 16 Desember 2026, angkanya tetap. Karena `url_sumber` hanya memuat satu alamat, nama dan tanggal halaman asuransi ditulis di kolom `sumber`. Baris `resmi` memakai `dicek_pada = 2026-12-16`, tanggal kedua belas baris dicocokkan ulang dengan bantuan AI, sedangkan baris `asumsi` dibiarkan kosong. Sebelumnya, tahap B issue #5 dinyatakan selesai oleh ketua tim pada 14 Desember 2026, tanpa catatan pencocokan per URL.

- **Titik hitung.** Halaman itu menghitung tenggat sejak status pesanan 'Dikirim', dan untuk GoSend serta GrabExpress sejak paket diambil kurir. Di PasarSim keduanya adalah `dikirim_pada`, yaitu waktu baris pelacakan `dijemput`. `ambang_macet_hari` tetap dihitung dari `estimasi_tiba` dan tetap angka saya [asumsi].
- **`jnt` dan `ninja`.** J&T Express dan Ninja Xpress tidak tercantum di halaman itu. Angkanya diambil dari artikel Shopee 2023 yang diperbarui 2024, sehingga diberi label `asumsi`. Artikel lama itu juga menulis Ninja Xpress belum punya pilihan asuransi, jadi `plafon_dengan_asuransi` milik `ninja` adalah asumsi.
- **Kode dengan beberapa layanan** memakai layanan regulernya: `jne` adalah JNE Reguler dan YES, `spx` adalah SPX Hemat, Sameday, dan Standard (SPX Instant 7 hari), `grab_sameday` adalah GrabExpress Sameday. Untuk SPX, halaman itu menulis "15 hari kalender untuk barang rusak atau setelah status pesanan 'Dikirim'". Tabel ini membacanya sebagai 15 hari sejak 'Dikirim'.
- **Belum dimodelkan** [penyederhanaan]: plafon Sentral Cargo Rp200.000 per kg (barisnya memakai rumus umum), plafon asuransi milik jasa kirim sendiri (ID Express dan J&T Cargo Rp20.000.000, Indopaket Rp1.000.000), JNE Trucking (plafon Rp2.000.000), dan KTP yang diwajibkan untuk GoSend, GrabExpress, dan JNE.

Dua baris lain:

| `jasa_kirim` | `jenis` | `tenggat_hari` | Lainnya | Sumber |
|---|---|---|---|---|
| `*` | `retur` | 2 | `bukti_wajib = {}` | Seller Center TikTok Shop by Tokopedia, "Pengembalian Barang dan Pengembalian Dana", 10 Desember 2026, `resmi` |
| `*` | `selisih_berat` | 7 | `toleransi_berat_gram = 200`, `bukti_wajib = {resi, detail_pesanan, foto_timbangan}` | `asumsi` |

- **Retur.** Halaman itu (https://seller-id.tokopedia.com/university/essay?knowledge_id=1683292773779217) memberi penjual 2 hari kalender untuk menanggapi, lalu permintaan disetujui otomatis. Halaman lain bertanggal 18 Juni 2025 menyebut 48 jam (https://seller-id.tokopedia.com/university/essay?knowledge_id=7753815881746178). Dibaca 13 Desember 2026, `dicek_pada = 2026-12-14` berdasarkan pernyataan ketua tim untuk tahap B issue #5 di atas. Halaman ini tidak ikut dicocokkan ulang pada 16 Desember.
- **Selisih berat** dipotong pada 16 Desember 2026 (#22). Barisnya tetap `asumsi` dan tidak dibaca detektor mana pun. Sumber resmi yang sudah ditemukan, untuk pengembangan sesudah lomba: Shopee menerima klaim lewat Customer Service paling lambat 30 hari kalender sejak pesanan dibuat, dengan toleransi pembulatan 300 g (https://seller.shopee.co.id/edu/article/9796). TikTok Shop memberi 40 hari kalender (https://seller-id.tokopedia.com/university/essay?knowledge_id=7753807673476865). Bila fitur ini kelak dibangun, ganti dulu angka 7 hari dan 200 g dengan angka resmi itu.

Tarif biaya layanan logistik simulasi, dipakai PasarSim untuk baris `biaya_logistik`, disimpan sebagai konstanta di `src/bersama/aturan-benih.ts`:

| Berat ditagih | Biaya |
|---|---|
| sampai 500 g | Rp690 |
| sampai 1.000 g | Rp1.150 |
| sampai 2.000 g | Rp1.840 |
| sampai 5.000 g | Rp3.220 |
| di atas 5.000 g | Rp5.060 |

Hanya ujung bawah dan ujung atas yang meniru angka berita Kontan (rancangan bagian 2). Tiga angka tengah adalah buatan untuk simulasi [asumsi] dan harus diberi label begitu di aplikasi.

### 6.2 Toko simulasi

- Nama toko: "Toko Rotan Jaya".
- Jam simulasi awal, disebut **T0**: `2026-12-01T09:00:00+07:00`.
- 150 pesanan bernomor `A1001` sampai `A1150`. Pesanan ke-k (k = nomor dikurangi 1001) dibuat pada `T0 - 1080 jam + 7 jam x k`.
- Pembangkit angka acak: mulberry32 dengan benih `20261209`, supaya setiap toko berisi data yang sama.
- Pesanan acak (bukan skenario tertanam): produk dari katalog di bawah, jasa kirim dipilih dari `jnt`, `sicepat`, `spx`, `jne`, `anteraja`, `ninja`, 10% berasuransi, `dikirim_pada = dibuat_pada + 4 jam`, `estimasi_tiba = dibuat_pada + 72 jam`, `berat_ditagih_gram = berat_produk_gram`. Bila estimasi tiba tidak melewati T0, pesanan berstatus `terkirim` tepat pada estimasi tiba. Bila melewati T0, berstatus `dikirim`.
- Dengan aturan itu **pesanan acak tidak pernah macet, hilang, atau salah timbang**. Semua kebocoran berasal dari skenario tertanam di 6.3.
- Baris pencairan untuk tiap pesanan `terkirim`, dicatat 24 jam setelah tiba: `penjualan` (+harga barang), `biaya_admin` (minus 8% harga barang, dibulatkan ke rupiah terdekat), `biaya_logistik` (minus tarif menurut berat ditagih).
- Pelacakan pesanan acak: `dijemput` (+4 jam), `transit` (+24 jam), `tiba_di_gudang` (+48 jam), `diantar` dan `terkirim` (saat tiba). Baris yang waktunya sesudah jam simulasi belum dibuat.
- Nomor resi berbentuk `SIM-<nomor>`, misalnya `SIM-A1128`, supaya jelas bukan nomor resi sungguhan.

Katalog produk:

| Produk | Harga | Berat |
|---|---|---|
| Tatakan gelas rotan isi 6 | Rp45.000 | 250 g |
| Keranjang rotan kecil | Rp64.000 | 300 g |
| Kotak tisu rotan | Rp78.000 | 350 g |
| Tas rotan bulat | Rp95.000 | 400 g |
| Nampan rotan | Rp120.000 | 600 g |
| Lampu gantung rotan | Rp185.000 | 900 g |
| Cermin bingkai rotan | Rp240.000 | 1.500 g |
| Keranjang cucian rotan | Rp275.000 | 1.800 g |
| Rak dinding rotan | Rp310.000 | 2.200 g |
| Kursi anak rotan | Rp450.000 | 4.500 g |

Ongkir pesanan acak: tarif dasar per jasa kirim (`jnt` 11.000, `sicepat` 9.000, `spx` 9.600, `jne` 18.000, `anteraja` 14.000, `ninja` 13.000) ditambah 3.000 untuk tiap kilogram di atas kilogram pertama, dibulatkan ke atas.

### 6.3 Skenario tertanam

Skenario menimpa pesanan acak bernomor sama. Waktu ditulis relatif terhadap T0. Nomor pesanan di sketsa rancangan hanya ilustrasi. Nomor di tabel inilah yang berlaku.

**Paket hilang yang belum diganti.** Enam kasus ini harus ditemukan detektor, tidak lebih dan tidak kurang.

| Nomor | Jasa kirim | Asuransi | Harga | Ongkir | Pemicu | Dikirim | Estimasi tiba | Nilai klaim | Tenggat | Status awal | Foto paket |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `A1128` | `jnt` | tidak | 185.000 | 12.000 | macet, pelacakan terakhir T0-4 hari di gudang Bekasi | T0-5 hari | T0-4 hari | 120.000 | T0+2 hari | `terbuka` | ada |
| `A1124` | `jne` | ya | 450.000 | 18.000 | macet | T0-9 hari | T0-6 hari | 450.000 | T0+5 hari | `terbuka` | ada |
| `A1131` | `sicepat` | tidak | 64.000 | 9.000 | status `hilang` sejak T0-1 hari | T0-11 hari | T0-9 hari | 64.000 | T0+3 hari | `terbuka` | **tidak ada** |
| `A1104` | `jnt` | tidak | 95.000 | 11.000 | status `hilang` | T0-12 hari | T0-10 hari | 95.000 | T0-5 hari | `hangus` | ada |
| `A1094` | `anteraja` | tidak | 310.000 | 14.000 | macet | T0-22 hari | T0-19 hari | 140.000 | T0-8 hari | `hangus` | ada |
| `A1086` | `grab_sameday` | tidak | 78.000 | 20.000 | status `hilang` | T0-20 hari | T0-20 hari | 78.000 | T0-17 hari | `hangus` | ada |

Tenggat adalah kolom Dikirim ditambah `tenggat_hari` jasa kirimnya (6.1). Pesanan skenario paket hilang memakai `dibuat_pada = dikirim_pada - 4 jam`, menimpa rumus nomor pesanan di 6.2, supaya tidak ada paket yang dikirim sebelum dipesan. Pelacakannya dimulai dengan baris `dijemput` pada waktu Dikirim.

Pesanan macet punya `macet = true` dan status `dikirim`. Pesanan hilang punya status `hilang` dan satu baris pelacakan berkode `hilang`.

Waktu kejadian terakhir yang tidak disebut tabel ditetapkan saat #10 dikerjakan [asumsi]: `A1124` berhenti di gudang pada T0-7 hari dan `A1094` pada T0-20 hari. `A1104` dinyatakan hilang pada T0-9 hari, `A1086` pada T0-19 hari, dan `A1100` pada T0-12 hari. Detektor tidak membaca waktu ini.

Produk pesanan skenario adalah produk katalog (6.2) dengan harga atau berat yang sama. Kolom yang tidak disebut tabel mana pun memakai isi pesanan acaknya, dan ongkir yang tidak disebut dihitung dengan tarif 6.2.

**Pembanding yang tidak boleh ditangkap.**

| Nomor | Keadaan | Kenapa bukan kasus |
|---|---|---|
| `A1100` | `spx`, tanpa asuransi, status `hilang`, harga 240.000, ongkir 9.600, ada baris `ganti_rugi` +96.000 pada T0-9 hari | Sudah diganti |
| `A1142` | `jnt`, status `dikirim`, estimasi tiba T0-1 hari, `macet = false` | Terlambat 1 hari, di bawah ambang 3 hari. Akan terkirim saat jam dimajukan |
| `A1132` | `sicepat`, estimasi tiba T0-4 hari, `terkirim` pada T0-2 hari | Terlambat tetapi sampai |

**Salah timbang** (data contoh saja). Detektornya dipotong pada 16 Desember 2026 (#22), jadi Recourse tidak membuka kasus dari pesanan ini dan nilainya tidak masuk papan uang. Ketiga pesanan memakai `sicepat`, terkirim tepat pada estimasi tiba T0-3 hari, dan baris `biaya_logistik`-nya dicatat 24 jam kemudian, pada T0-2 hari.

| Nomor | Berat produk | Berat ditagih | Biaya ditagih | Biaya seharusnya | Selisih |
|---|---|---|---|---|---|
| `A1134` | 400 g | 2.400 g | 3.220 | 690 | 2.530 |
| `A1135` | 300 g | 1.200 g | 1.840 | 690 | 1.150 |
| `A1136` | 350 g | 900 g | 1.150 | 690 | 460 |

Dua pesanan lain juga ditagih lebih berat: `A1138` (`sicepat`, 400 g ditagih 550 g) dan `A1139` (`jnt`, 1.500 g ditagih 1.900 g).

**Retur.**

| Nomor | Keadaan | Hasil di Recourse |
|---|---|---|
| `A1137` | `menunggu`, dibuat T0-17 jam, alasan "Barang yang datang penyok di bagian pegangan, saya minta uang kembali.", satu foto | Kasus `terbuka`, sisa 31 jam |
| `A1068` | `diterima_otomatis` pada T0-18 hari | Kasus `lolos_otomatis` |
| `A1059` | `diterima`, ditanggapi T0-22 hari | Bukan kasus |
| `A1048` | `ditolak`, ditanggapi T0-25 hari | Bukan kasus |

`A1068` dan `A1059` juga punya baris `pengembalian_dana` senilai minus harga barang pada waktu diterimanya, sama seperti saat simulator berjalan (bagian 7 dan `03-kontrak-api.md` bagian B.3). Kolom `foto` berisi nama berkas saja, misalnya `retur-rusak-1.jpg`.

**Pesanan dalam pengiriman untuk tombol panel.**

| Nomor | Jasa kirim | Asuransi | Harga | Ongkir | Estimasi tiba | Nilai klaim bila dihilangkan | Foto paket |
|---|---|---|---|---|---|---|---|
| `A1148` | `jnt` | tidak | 185.000 | 12.000 | T0+1 hari | 120.000 | **tidak ada** |
| `A1149` | `spx` | tidak | 240.000 | 9.600 | T0+1 hari | 96.000 | ada |
| `A1150` | `jne` | ya | 450.000 | 18.000 | T0+2 hari | 450.000 | ada |

`A1148` dipakai untuk adegan "agen meminta satu bukti yang kurang". `A1149` dipakai untuk adegan "agen mengajukan sendiri berdasarkan mandat".

### 6.4 Keadaan awal sebuah toko baru

Setelah sinkronisasi pertama pada T0, papan uang harus menunjukkan angka ini. Angka ini dipakai sebagai uji emas.

| Ukuran | Nilai |
|---|---|
| Ditemukan | Rp947.000 |
| Diajukan | Rp0 |
| Kembali | Rp0 |
| Hangus | Rp313.000 |
| Retur ditanggapi | 0 |
| Retur lolos otomatis | 1 |

Baris retur baru terisi sejak detektor retur dibangun di fase 3. Di fase 1 dan 2 angkanya 0.

Hitungannya: ditemukan = 120.000 + 450.000 + 64.000 + 95.000 + 140.000 + 78.000. Hangus = 95.000 + 140.000 + 78.000.

### 6.5 Bukti bawaan sisi Recourse

Saat toko demo dibuat, Recourse menambahkan satu baris `bukti` berjenis `foto_paket`, `sumber = 'benih'`, untuk setiap pesanan kecuali `A1131` dan `A1148`. `aset_statis`-nya bergiliran antara `/contoh/paket-1.jpg` sampai `/contoh/paket-4.jpg`. Pesanan baru yang muncul saat jam dimajukan tidak punya foto, jadi agen akan meminta bukti.

Berkas contoh yang harus dibuat tim sendiri, tanpa nama, alamat, atau nomor telepon sungguhan: `paket-1.jpg` sampai `paket-4.jpg`, `retur-rusak-1.jpg`, `retur-warna-1.jpg`.

## 7. Perilaku jam simulasi

Tombol "Maju 1 hari" menjalankan langkah ini berurutan di dalam satu transaksi, lalu mengirim webhook:

1. `sim_jam.sekarang` ditambah 24 jam.
2. Klaim berstatus `menunggu` diputuskan otomatis (aturannya di `03-kontrak-api.md` bagian C). Banding berstatus `menunggu` juga.
3. Retur `menunggu` yang tenggatnya lewat menjadi `diterima_otomatis`, dan baris `pengembalian_dana` bernilai minus harga barang ditambahkan ke pencairan.
4. Pesanan `dikirim` dengan `macet = false` yang estimasi tibanya sudah lewat menjadi `terkirim`, lengkap dengan baris pelacakan dan pencairannya.
5. Tiga pesanan baru dibuat dengan aturan pesanan acak, bernomor lanjutan, berstatus `dikirim`. Tujuannya supaya selalu ada pesanan untuk tombol "Hilangkan paket".

Panel selalu memajukan 24 jam. Dalam uji, `majukanJam` juga menerima jumlah jam bulat positif. Setiap kelipatan 24 jam sejak T0 yang terlewati menambah tiga pesanan. Ketiganya dibuat empat jam sebelum batas hari itu dan dijemput tepat di batasnya. Benih acak ditambah nomor hari supaya satu lompatan beberapa hari menghasilkan pesanan yang sama dengan beberapa lompatan sehari. A1142 sudah terlambat pada T0 sehingga kedatangannya dicatat pada pemajuan pertama. Tenggat retur masih berlaku tepat pada batasnya. Pengembalian otomatis dicatat dengan waktu tenggat ketika jam sudah melewati batas itu.

## 8. Transisi status

### 8.1 Kasus

| Dari | Ke | Pemicu | Pelaku |
|---|---|---|---|
| (belum ada) | `terbuka` | Detektor menemukan, tenggat belum lewat | sinkronisasi |
| (belum ada) | `hangus` | Detektor menemukan paket hilang yang tenggatnya sudah lewat | sinkronisasi |
| (belum ada) | `lolos_otomatis` | Retur `diterima_otomatis` dalam 30 hari simulasi terakhir | sinkronisasi |
| (belum ada) | `diabaikan` | Mandat `abaikan` cocok saat kasus dibuka | sinkronisasi |
| `terbuka` | `diajukan` | `ajukan_klaim` dijalankan | pelaksana |
| `terbuka` | `hangus` | Jam simulasi melewati tenggat (paket hilang) | sinkronisasi |
| `terbuka` | `lolos_otomatis` | Jam simulasi melewati tenggat (retur) | sinkronisasi |
| `terbuka` | `ditanggapi` | `tanggapi_retur` dijalankan | pelaksana |
| `terbuka` | `diabaikan` | Mandat `abaikan` cocok saat agen meminta `ajukan_klaim` | pelaksana |
| `terbuka`, `ditawar_sebagian`, `ditolak` | `ditutup` | `tutup_kasus_tanpa_hasil` dijalankan | pelaksana |
| `diajukan` | `disetujui` | Pasar menyetujui klaim | sinkronisasi |
| `diajukan` | `ditawar_sebagian` | Pasar menawar sebagian | sinkronisasi |
| `diajukan` | `ditolak` | Pasar menolak | sinkronisasi |
| `diajukan` | `ditutup` | Pemilik membatalkan klaim yang belum diputuskan | API batalkan klaim |
| `ditawar_sebagian` | `disetujui` | `terima_kompensasi_sebagian` dijalankan | pelaksana |
| `ditolak` | `banding` | `ajukan_banding` dijalankan | pelaksana |
| `banding` | `disetujui` | Banding dikabulkan | sinkronisasi |
| `banding` | `ditutup` | Banding ditolak | sinkronisasi |
| `disetujui` | `dana_masuk` | Baris `ganti_rugi` untuk klaim itu ditemukan di pencairan | pelaksana atau sinkronisasi |

Setiap transisi ditulis sebagai `UPDATE kasus SET status = <baru> WHERE id = <id> AND status = <lama>`. Bila tidak ada baris yang berubah, pemanggil berhenti tanpa galat, karena artinya pihak lain sudah lebih dulu.

### 8.2 Run

| Dari | Ke | Pemicu |
|---|---|---|
| (belum ada) | `berjalan` | Kasus `terbuka` dibuka dan tidak diabaikan |
| `berjalan` | `menunggu_manusia` | Ada pemanggilan yang menunggu izin atau bukti |
| `berjalan` | `menunggu_pihak_luar` | `ajukan_klaim` atau `ajukan_banding` dijalankan, atau `selesaikan_kasus` menunggu dana |
| `menunggu_manusia` | `berjalan` | Pemilik menjawab dan semua pemanggilan giliran itu sudah terjawab |
| `menunggu_manusia` | `menunggu_pihak_luar` | Pemilik menyetujui `ajukan_klaim` atau `ajukan_banding` |
| `menunggu_pihak_luar` | `berjalan` | Keputusan pasar tiba |
| apa pun yang belum akhir | `selesai` | Kasus mencapai status akhir |
| `menunggu_manusia` | `selesai` | Pemilik menolak alat yang sama untuk kedua kalinya (`DIHENTIKAN_PEMILIK`). Kasus tetap di statusnya |
| `berjalan` | `gagal` | 25 giliran model, atau 3 galat model berturut-turut |

## 9. Papan uang

Dihitung dengan satu kueri atas tabel `kasus` milik toko, dibatasi `dibuka_pada >= waktu_sim - 30 hari`:

| Angka | Definisi |
|---|---|
| Ditemukan | Jumlah `nilai_klaim` semua kasus `paket_hilang` |
| Diajukan | Jumlah `nilai_klaim` kasus yang `diajukan_pada`-nya terisi |
| Kembali | Jumlah `nilai_kembali` kasus berstatus `dana_masuk` |
| Hangus | Jumlah `nilai_klaim` kasus berstatus `hangus` |
| Retur ditanggapi | Banyaknya kasus `retur` berstatus `ditanggapi` |
| Retur lolos otomatis | Banyaknya kasus `retur` berstatus `lolos_otomatis` |

Kalimat pembuka dasbor, "Rp... masih bisa dikejar", adalah jumlah `nilai_klaim` semua kasus yang statusnya belum akhir, termasuk yang sudah diajukan. Angka ini dihitung `nilaiMasihDikejar` (`src/inti/kalkulator.ts`) dari daftar kasus, jadi tidak ditambahkan ke jawaban `GET /api/papan`.

Semua angka itu berasal dari simulasi dan tidak boleh dipakai di proposal sebagai bukti dampak nyata (rancangan bagian 11).

## 10. Diagram hubungan tabel Recourse

Untuk lampiran proposal. Tabel `sim_` tidak digambar di sini karena berdiri sendiri.

```mermaid
erDiagram
  toko ||--o{ kasus : memiliki
  toko ||--o{ mandat : menulis
  toko ||--o{ bukti : menyimpan
  kasus ||--o{ run : dikerjakan
  run ||--o{ langkah : mencatat
  run ||--o{ persetujuan : meminta
  kasus ||--o{ catatan_aksi : diaudit
  mandat ||--o{ catatan_aksi : mengizinkan
  persetujuan ||--o{ catatan_aksi : memutuskan
  aturan_klaim }o..o{ kasus : "dipakai menghitung"
```
