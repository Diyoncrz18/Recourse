# Tinjauan Dokumen Issue #1: Tahap A (Pra-tinjau)

- Issue: https://github.com/Diyoncrz18/Recourse/issues/1
- Rencana: `docs/superpowers/plans/2026-12-13-issue-1-tinjau-dokumen.md`
- Disusun: 13 Desember 2026 oleh sub sesi Claude Code, dengan bantuan AI (dicatat di `docs/lomba/catatan-pemakaian-ai.md`)
- Status: **bahan tahap B**. Belum ada temuan yang diterapkan, dan dokumen yang ditinjau belum diubah.

Cara memakai berkas ini:

1. Tiap anggota membaca sesuai jalurnya dan mencentang barisnya di bagian 4.
2. Di rapat tahap B, setiap baris di bagian 3 diberi keputusan di kolom "Keputusan tim": **terima**, **tolak**, atau **pindah #nomor**.
3. Sesudah itu sub sesi menjalankan tahap C dari berkas ini.

## 1. Inventaris (A1)

| Dokumen | Baris | Kata | Status sekarang | Wajib dibaca | Waktu baca seluruhnya |
|---|---|---|---|---|---|
| `docs/00-indeks-dokumen.md` | 143 | 1.541 | draf | Semua | 11 menit |
| `docs/2026-12-09-ide-a-rancangan.md` | 580 | 6.287 | ide terpilih tim, isinya belum ditinjau | Semua, bagian 1 sampai 4, 6, 12, 16 | 42 menit |
| `docs/recourse/01-keputusan-teknis.md` | 381 | 4.680 | draf | Semua, bagian 2 dan 11. Frontend: bagian 8 dan 9 | 32 menit |
| `docs/recourse/02-model-data.md` | 539 | 4.727 | draf | Agen dan backend, simulator dan data | 32 menit |
| `docs/recourse/03-kontrak-api.md` | 489 | 4.145 | draf | Simulator dan data, frontend | 28 menit |
| `docs/recourse/04-spesifikasi-agen.md` | 670 | 6.582 | draf | Agen dan backend | 44 menit |
| `docs/recourse/05-aturan-penulisan-kode.md` | 234 | 2.685 | draf | Semua | 18 menit |
| Rencana fase 1 (`2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md`) | 2.069 | 12.245 | tanpa baris status | Rinci menurut jalur | 82 menit |
| Rencana fase 2 (`2026-12-09-recourse-fase-2-paket-hilang.md`) | 1.434 | 9.893 | tanpa baris status | Sekilas | 66 menit |
| Rencana fase 3 (`2026-12-09-recourse-fase-3-mandat-dan-retur.md`) | 1.246 | 9.455 | tanpa baris status | Sekilas | 64 menit |
| Rencana fase 4 (`2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md`) | 845 | 6.198 | tanpa baris status | Sekilas | 42 menit |

Jumlah baris keempat rencana fase 5.594, sama dengan rencana issue #1. Jumlah task 15, 11, 9, dan 7, sama dengan indeks.

**Perkiraan waktu baca per jalur.** Cara hitung: jumlah kata bagian yang wajib dibaca dibagi 150 kata per menit, dibulatkan ke atas. Tabel dan kode dibaca lebih lambat, jadi anggap angka ini batas bawah. Guidebook tidak dihitung karena berkasnya tidak ada di repo.

| Jalur | Bacaan | Perkiraan |
|---|---|---|
| Semua, hari pertama | Indeks seluruhnya (11), rancangan bagian 1 sampai 4, 6, 12, 16 (17), `01` bagian 2 dan 11 (4), `05` seluruhnya (18), guidebook | 50 menit ditambah guidebook. Indeks bagian 4 memperkirakan 90 menit termasuk guidebook |
| Semua | Tabel temuan berkas ini (bagian 3) | Sekitar 30 menit |
| Semua | Rencana fase 2 sampai 4 sekilas: judul task, Interfaces, dan daftar "Selesai fase" | Sekitar 10 menit per fase (perkiraan kasar) |
| Agen dan backend | `04` seluruhnya (44), `02` bagian 3, 4, dan 8 (16), rencana fase 1 Task 10 sampai 15 (35) | 95 menit |
| Simulator dan data | `02` bagian 5 sampai 7 (13), `03` bagian B sampai D (11), rencana fase 1 Task 3 sampai 8 (25) | 49 menit |
| Frontend | `01` bagian 8 dan 9 (8), `03` bagian A (12), rancangan bagian 6.3 (3) | 23 menit |
| Ketua tim | Empat dokumen lomba dan "Pekerjaan nonkode minggu ini" di tiap rencana | Di luar inventaris issue ini, tidak dihitung |

Bila tim memakai pembagian task dari tabel urutan rencana fase 1 (lihat temuan 16), jalur agen membaca Task 8, 9, 10, 11, 14, dan 15 (35 menit), jalur simulator Task 3 sampai 7, 12, dan 13 (29 menit), dan frontend ikut Task 11 dan 13 (12 menit).

## 2. Hasil delapan pemeriksaan (A2)

Semua pemeriksaan dijalankan pada kesebelas dokumen di inventaris. Rencana fase 1 dan 2 dibaca sendiri. Rencana fase 3 dan 4 dibaca utuh oleh subagen, dan setiap temuannya saya cek ulang di baris yang disebut sebelum masuk tabel. Dokumen lomba hanya dicek untuk tanggal (pemeriksaan 4).

| No | Pemeriksaan | Cara | Hasil | Temuan |
|---|---|---|---|---|
| 1 | Nama domain | Membaca berdampingan enum dan kolom `02` bagian 3 dan 4, skema `03`, alat dan gerbang `04` bagian 4, 6, 7, dan kode di rencana | Nama tabel, status, jenis kasus, dan 21 alat (19 di rancangan bagian 7.3 ditambah 2, `04:184`) konsisten. Selisih ada pada kolom yang diisi, nilai enum, nama berkas, dan perilaku | 2, 3, 4, 5, 9, 13, 14, 15, 18 sampai 23, 27 sampai 30, 34 |
| 2 | Kode galat | Skrip mengambil semua token HURUF_BESAR dari `04` dan rencana, lalu mencocokkannya dengan `03` bagian F, `04:220`, `04` bagian 7, dan `02:128` | Tidak ada kode yatim. Lihat catatan di bawah tabel | 12, 15, 27, 29 |
| 3 | Angka | Menghitung ulang skenario benih: Rp947.000 (120 + 450 + 64 + 95 + 140 + 78 ribu), Rp313.000 hangus, Rp951.140, Rp953.670, mandat 5 dari 6 kasus Rp497.000, mandat dua jenis 6 dari 7 Rp501.140, selisih berat 2.530 + 1.150 + 460 = 4.140, tarif 690, 1.150, 1.840, 3.220, toleransi 200 gram, pagar 2.000, 12, 300, batas 25 giliran, 150 pesanan, ambang 1, 3, 5, 7 hari, minggu ISO 2026-W48 dan 2026-W53 | Semua angka sama di `02`, `04`, dan rencana. Selisih hanya pada istilah dan contoh di rancangan | 17, 32, 48 |
| 4 | Tanggal | Mencari 15, 22, 29 Desember, 3 Januari, 6 Januari, dan tanggal lain di indeks, rancangan, rencana fase, rencana issue, dan `docs/lomba/` | Target fase, pembekuan, dan pengumpulan sama di semua dokumen | 25, 26, 44 |
| 5 | Rujukan bagian | Skrip mencocokkan setiap "bagian N" dengan judul bagian berkas tujuannya, lalu isinya dibaca | Semua nomor bagian yang dirujuk ada. Yang salah adalah isinya | 10, 11, 24, 36, 41, 42 |
| 6 | Versi | `01` bagian 4 dibandingkan dengan `package.json` | Next.js 16.5.1, Tailwind 4.3.x, Drizzle 0.45.4 dan 0.31.11, Zod 4.6.7, Vitest 5.1.2, PGlite 0.6.3, `@types/node` 24, dan Node 22.12 cocok | 37, 38, 39 |
| 7 | Asumsi terbuka | Mencari `[asumsi`, `[belum diuji`, "belum diuji", dan "asumsi" di semua dokumen | 12 tanda di rancangan, `01`, `02`, dan `04`, ditambah daftar "belum diuji" indeks bagian 6 dan keputusan rancangan bagian 14. Rencana fase 1 sampai 4 tidak memuat tanda sama sekali | 43, 50 sampai 64 |
| 8 | Aturan menulis | Skrip mencari U+2014 dan U+2013 | Nol tanda pisah panjang dan sedang di semua dokumen. Rancangan memakai "s.d." untuk rentang | 49 |

**Catatan pemeriksaan 2.** Kriteria di rencana issue #1 meminta setiap kode di `04` dan rencana terdaftar di tabel `03`. Itu bertentangan dengan `03:489`, yang sengaja menaruh kode hasil alat dan gerbang di `04` bagian 6 dan 7, bukan di API. Saya memakai rancangan `03:489`. Bila tim ingin kriteria harfiah, sebelas kode ini hanya ada di `04`: `AKSI_TIDAK_SESUAI_TAHAP`, `ALAT_TIDAK_TERSEDIA`, `BUKAN_PESANAN_KASUS`, `BUKTI_MERAGUKAN`, `BUKTI_TIDAK_BISA_DIMINTA`, `DRAF_BELUM_ADA`, `MANDAT_WAJIB_IZIN`, `MENYANGKUT_PEMBELI`, `SATU_JEDA_PER_GILIRAN`, `TANPA_MANDAT`, `TIDAK_BISA_DIMANDATKAN`. Dua di antaranya keluar ke API lewat temuan 15.

**Temuan di luar delapan pemeriksaan.** Saat membaca rencana fase, saya menemukan kode uji yang tidak akan jalan dan rujukan berkas yang tidak ada (temuan 1, 6, 7, 8, 16, 31, 33, 35, 40, 45, 46, 47). Semuanya ikut dicek di barisnya.

## 3. Tabel temuan

Singkatan di kolom Temuan dan Usulan: `indeks` untuk `docs/00-indeks-dokumen.md`, `rancangan` untuk `docs/2026-12-09-ide-a-rancangan.md`, `01` sampai `05` untuk `docs/recourse/0N-*.md`, `F1` sampai `F4` untuk rencana fase 1 sampai 4, `RI` untuk `docs/2026-12-13-rencana-issue-github.md`, `KP` untuk `docs/lomba/kerangka-proposal.md`, dan `DP` untuk `docs/lomba/daftar-periksa-pengumpulan.md`. Kolom Letak selalu memakai nama berkas lengkap.

Jumlah: 12 salah, 25 selisih, 12 basi, 15 asumsi. Urutan di tiap jenis dari yang paling berdampak.

### 3.1 Salah

| No | Letak | Temuan | Usulan | Jenis | Keputusan tim |
|---|---|---|---|---|---|
| 1 | `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:52` sampai `:55`, `2026-12-13-rencana-issue-github.md:83`, `:84`, `:85`, `:87` | Kolom "Butuh" di tabel urutan F1 lebih sedikit daripada yang dipakai task-nya sendiri. Task 8 memakai tipe `Pesanan` dan `BarisPencairan` dari Task 6 (F1:993). Task 9 memakai Route Handler Task 6 dan 7 (F1:1091). Task 10 memakai `MetaLangkah` dari Task 2 (F1:1218). Uji Task 11 memakai `majukanJam` dari Task 7 (F1:1345, F1:1435). RI mewarisi celah yang sama di #13, #14, #15, dan #17, sehingga jalur agen bisa mulai sebelum prasyaratnya ada | Tambahkan 6 ke Task 8, 7 ke Task 9, 2 ke Task 10, dan 7 ke Task 11. Di RI: #13 tambah 11, #14 tambah 12, #15 tambah 7, #17 tambah 12 | salah | |
| 2 | `2026-12-09-recourse-fase-2-paket-hilang.md:866` | Transaksi `ajukan_klaim` hanya mengubah kasus menjadi `diajukan` dengan `tenggat = null`. `04:105` mewajibkan `id_klaim_sim` dan `diajukan_pada` ikut terisi, `02:515` menghitung angka "Diajukan" dari `diajukan_pada`, dan uji F2:1065 mengharapkan `diajukan: 120000` | Tambahkan `id_klaim_sim` dan `diajukan_pada` ke transaksi di F2:866 | salah | |
| 3 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:242`, `:243`, `:696`, `:697`, `:708`, `:710` | Sesudah `majuJam` dan `sinkron`, uji mengharapkan kasus langsung `dana_masuk`. Menurut F2:1058 sampai F2:1063 dan `04:604`, kasus baru `disetujui` dan run masih `berjalan`. Agen perlu satu giliran `selesaikan_kasus`, padahal naskah F4:229 tidak memuat `SELESAI` dan tidak ada `k.maju()`. Uji alur selisih berat, uji "kasus yang bersih lulus enam butir", dan uji pelanggaran butir akan gagal | Tambahkan `SELESAI` ke naskah dan `await k.maju()` sesudah `sinkron`, seperti F2:1057 sampai F2:1062 | salah | |
| 4 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:582`, `:616`, `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:1339` | F1:1339 membuat beranda di `src/app/(recourse)/page.tsx`, tetapi tidak menghapus `src/app/page.tsx` dari templat `create-next-app` yang sudah ada di repo. Dua halaman yang sama-sama menjawab `/` membuat build Next.js gagal. F4:582 dan F4:616 lalu mengubah `src/app/page.tsx`, dan F4:581 menaruh `putar-ulang` di luar grup `(recourse)/`, padahal `01:174` menaruh beranda dan putar ulang di grup itu | F1 Task 11: hapus `src/app/page.tsx` templat. F4: ganti ke `src/app/(recourse)/page.tsx` dan `src/app/(recourse)/putar-ulang/page.tsx` | salah | |
| 5 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:63`, `:75`, `:305`, `:432` | Tiga nama berkas tidak ada di rencana lain maupun `01`: `src/inti/hitung.ts` (seharusnya `kalkulator.ts`, F1:480, `01:193`), `src/inti/validator-teks.ts` (seharusnya `validator-klaim.ts`, F2:606, `01:193`), dan `src/agen/loop.ts` (seharusnya `majukan-run.ts`, `04:126`, `01:194`) | Ganti ketiga nama di F4 | salah | |
| 6 | `2026-12-09-recourse-fase-2-paket-hilang.md:537` | `const jawab = () => jawabTertunda(k.l, (await k.run()).id, ...)` memakai `await` di fungsi panah yang bukan `async`, sehingga berkas uji gagal diurai | `const jawab = async () => ...` | salah | |
| 7 | `2026-12-09-recourse-fase-2-paket-hilang.md:560`, `:563`, `:1237` | Uji memanggil `masukSebagai(tokoB)`, tetapi fungsi ini tidak didefinisikan di rencana mana pun. F1 hanya punya `kukiTiruan` (F1:1123) | Tambahkan `masukSebagai` ke bantuan uji F2 Task 1 beserta tanda tangannya, atau tulis ulang uji dengan `kukiTiruan` | salah | |
| 8 | `2026-12-09-recourse-fase-2-paket-hilang.md:805`, `:818` | `tests/inti/kartu.test.ts` (F2:801) memakai `T0`, `LENGKAP`, dan `kartuA1124` tanpa mendefinisikannya. `T` dan `LENGKAP` hanya ada di `gerbang.test.ts` (F2:752, F2:754), F1 hanya mengekspor `T0_BAWAAN` (F1:568), dan `kartuA1124` tidak ada di mana pun | Tulis definisi ketiganya di uji kartu, atau pindahkan `T` dan `LENGKAP` ke bantuan bersama | salah | |
| 9 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:231` | `toMatchObject({ jenis: 'bukti' })`. `JENIS_PERSETUJUAN` hanya `izin` dan `permintaan_bukti` (`02:29`, F2:487) | Ganti menjadi `jenis: 'permintaan_bukti'` | salah | |
| 10 | `2026-12-09-recourse-fase-3-mandat-dan-retur.md:625`, `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:768`, `:819` | Tiga rujukan ke bagian rancangan yang salah. F3:625 "lima langkah rancangan bagian 6.4": bagian 6.4 adalah "Lima fitur utama", sedangkan lima langkah mandat ada di bagian 7.4 (rancangan:304). F4:768 "Lima fitur utama dari rancangan bagian 1": bagian 1 adalah Ringkasan, tabel fitur ada di 6.4 (rancangan:200). F4:819 "alur demo di rancangan bagian 13": bagian 13 adalah Kepatuhan lomba, alur demo ada di bagian 12 (rancangan:496) | Ganti menjadi bagian 7.4, 6.4, dan 12 | salah | |
| 11 | `00-indeks-dokumen.md:109` | "Enam yang pertama berasal dari `01-keputusan-teknis.md` bagian 11". Butir `01` bagian 11 sepadan dengan nomor 1 dan 2, 3, 4, 6, 7, dan 8 di tabel indeks. Nomor 5 (pendaftaran) tidak berasal dari `01`, dan nomor 7 dan 8 berasal dari sana | Tulis "Nomor 1 sampai 4 dan 6 sampai 8 juga tercatat di `01` bagian 11" | salah | |
| 12 | `2026-12-09-recourse-fase-2-paket-hilang.md:20` | Global Constraints F2: "kode galat ... sama persis dengan `02` dan `04`". Kode galat API ada di `03` bagian F, dan `03:489` menyatakan tabel itu sumbernya | Tambahkan `03-kontrak-api.md` bagian F ke kalimat itu | salah | |

### 3.2 Selisih

| No | Letak | Temuan | Usulan | Jenis | Keputusan tim |
|---|---|---|---|---|---|
| 13 | `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:20`, `05-aturan-penulisan-kode.md:43`, `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:186` | F1:20 dan `05:43` melarang `src/inti/` mengimpor `src/db/`. Namun F1:186 menaruh tipe baris (`BarisLangkah`, bentuk jsonb seperti `RincianNilai`) di `src/db/tipe.ts`, dan fungsi inti memakainya (F1:483 kalkulator, F1:1743 riwayat). Uji batas modul hanya melarang `db/klien` dan `db/skema` (F1:337). `01` mendaftar `tipe.ts` di `src/db/` (`01:179`) dan di `src/inti/` (`01:193`) | Pilih satu: (a) aturan menjadi "inti boleh mengimpor tipe dari `src/db/tipe.ts` saja" di F1:20 dan `05:43`, atau (b) tipe yang dipakai inti pindah ke `src/inti/tipe.ts` atau `src/bersama/`. Putuskan sebelum Task 3 dan 4 ditulis | selisih | |
| 14 | `02-model-data.md:129`, `04-spesifikasi-agen.md:164` | `02:129` mendefinisikan `run.model` sebagai "ID model yang dipakai giliran pertama". `04:164` mengganti `run.model` ke model cadangan saat pindah, dan uji F2:102 mengharapkan `model: 'cadangan-uji'` | Ikuti `04` dan uji F2, lalu ubah `02:129` menjadi "ID model yang dipakai run saat ini" | selisih | |
| 15 | `2026-12-09-recourse-fase-2-paket-hilang.md:903`, `:1319` | F2:903 menjawab "409 berkode sama" untuk penolakan gerbang selain tenggat, sehingga `AKSI_TIDAK_SESUAI_TAHAP` dan `BUKTI_TIDAK_LENGKAP` keluar ke API. Keduanya tidak ada di `03` bagian A.5 (`03:188` sampai `03:196`) maupun bagian F. Judul jejak F2:1319 "Kartu kedaluwarsa karena tenggat lewat" juga dipakai untuk kartu yang kedaluwarsa karena alasan lain | Daftarkan kedua kode di `03` A.5 dan F, atau petakan ke kode 409 yang sudah ada. Bedakan judul jejak menurut alasan | selisih | |
| 16 | `00-indeks-dokumen.md:100`, `:101` | Indeks memberi jalur agen "rencana fase 1 Task 10 sampai 15" dan jalur simulator "Task 3 sampai 8". Tabel urutan F1 (F1:52 sampai F1:59) dan RI:76 sampai RI:91 membagi lain: agen memegang Task 8, 9, 10, 11, 14, 15, simulator memegang Task 3 sampai 7, 12, 13, dan frontend ikut Task 11 dan 13 | Samakan indeks dengan tabel F1 | selisih | |
| 17 | `2026-12-09-ide-a-rancangan.md:242` | Rancangan: "Run berhenti ... setelah 25 langkah". `02:130`, `02:506`, `04:146`, dan `04:625` memakai "25 giliran model", dan `04:19` mendefinisikan langkah sebagai satu baris tabel, bukan satu giliran | Ubah rancangan menjadi "25 giliran model". Menurut indeks bagian 2 rancangan lebih tinggi, jadi tim perlu memilih dengan sadar | selisih | |
| 18 | `2026-12-09-recourse-fase-2-paket-hilang.md:1301` | Masukan `bangunJejak` hanya `langkah`, `persetujuan`, dan `nomorMandat`. `04:633` menyebut jejak dibangun dari langkah, persetujuan, dan `catatan_aksi` | Tambahkan `catatanAksi: BarisCatatanAksi[]` ke tanda tangan, atau hapus `catatan_aksi` dari `04:633` | selisih | |
| 19 | `2026-12-09-recourse-fase-2-paket-hilang.md:466`, `:1037` | Dua rincian rencana tidak ada di `04`: hasil `terima_kompensasi_sebagian` berbentuk `{ status: 'diterima', nilai }` (F2:1037, bandingkan `04:89` sampai `04:99`), dan argumen `minta_bukti` mewajibkan alasan 10 sampai 300 karakter (F2:466, bandingkan `04:199` dan `04:212`) | Tambahkan keduanya ke `04` bagian 4 dan 6 supaya rencana tidak menjadi sumber | selisih | |
| 20 | `2026-12-09-recourse-fase-2-paket-hilang.md:1401` | Tombol "Salin teks klaim" dan "Unduh bukti" muncul "bila kasus sudah diajukan". Rancangan:212 menulis "Setiap klaim yang sudah disetujui" | Pilih satu. "Diajukan" lebih berguna bagi seller sungguhan, tetapi rancangan yang lebih tinggi | selisih | |
| 21 | `2026-12-09-recourse-fase-2-paket-hilang.md:1272` | `Pemompa` hanya dipasang di dasbor. `01:250` menyebut pemompa berjalan selama "tab dasbor atau halaman kasus" terlihat | Pasang juga di halaman kasus (F2 Task 11), atau ubah `01:250` | selisih | |
| 22 | `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:365`, `:391` | F1 membuat `src/db/aturan.ts` (`isiAturan`, `muatAturan`). Struktur `01:179` hanya mendaftar `skema.ts`, `klien.ts`, `tipe.ts` di `src/db/`, dan `01:195` menaruh kueri Drizzle di `src/layanan/` | Tambahkan berkas itu ke `01:179`, atau pindahkan ke `src/layanan/` | selisih | |
| 23 | `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:1388` | Langkah `catatan` menyimpan teksnya di kolom `hasil` sebagai `{ pesan: string }`. `02:156` mendefinisikan `hasil` sebagai isi `functionResponse.response`, dan `02:157` hanya menyebut kolom `gerbang` untuk langkah `catatan` | Tambahkan pemakaian ini ke `02:156`, atau beri kolom sendiri | selisih | |
| 24 | `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:689`, `:782` | `tipe-pasar.ts` ditulis dari "`03` bagian B.2 dan D". `03:18` menyebut skema bagian B dan D, dan badan `POST /klaim` ada di B.3 | Ganti menjadi "bagian B dan D" | selisih | |
| 25 | `2026-12-09-ide-a-rancangan.md:476`, `2026-12-13-rencana-issue-github.md:114`, `2026-12-09-recourse-fase-3-mandat-dan-retur.md:1245`, `kerangka-proposal.md:3`, `:231`, `:232`, `00-indeks-dokumen.md:72` | Mulai menulis proposal berbeda. Rancangan (minggu 3), RI #34 ("Mulai 23 Des"), dan F3 (pekerjaan nonkode fase 3) mulai 23 Desember. KP mulai 29 Desember (bagian D 29 sampai 31 Desember, B dan C 31 Desember sampai 2 Januari), dan indeks:72 menulis "29 Des sampai 5 Jan" | Pilih satu tanggal mulai, lalu samakan kelima tempat | selisih | |
| 26 | `2026-12-09-recourse-fase-2-paket-hilang.md:1434`, `2026-12-09-recourse-fase-3-mandat-dan-retur.md:1244` | Rancangan:141, rancangan:524, F1:2067, dan indeks no. 8 mengunci jenis kasus ketiga pada 16 Desember. F2:1434 mencatat keputusan itu di akhir fase 2 (22 Desember), dan F3:1244 mendasarkan keputusan potong selisih berat pada 29 Desember pada "hasil wawancara seller", yang menurut rancangan:141 hanya berlaku sampai 16 Desember | F2:1434: "Sintesis wawancara selesai. Jenis kasus ketiga sudah dikunci 16 Desember". F3:1244: hapus "dan hasil wawancara seller" | selisih | |
| 27 | `04-spesifikasi-agen.md:220` | `RENCANA_SUDAH_ADA` terdaftar sebagai kode hasil alat, tetapi tidak dipakai di rencana mana pun dan tidak bisa terjadi: `alatTersedia` tidak menawarkan `buat_rencana` bila rencana sudah ada, jadi `ALAT_TIDAK_TERSEDIA` selalu lebih dulu | Hapus kode itu, atau tulis kapan ia muncul | selisih | |
| 28 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:304` | F4 membuat `src/layanan/pagar.ts`. `01:195` mendaftar `anggaran.ts` untuk pagar biaya | Pilih satu nama, lalu samakan `01` atau F4 | selisih | |
| 29 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:100` | Kejadian `salah_timbang` ditolak 409 `KEJADIAN_TIDAK_BERLAKU` bila berat baru tidak lebih besar daripada berat ditagih sekarang. `03:360` hanya mensyaratkan "Pesanan `terkirim`" | Tambahkan syarat itu ke `03:360` | selisih | |
| 30 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:562`, `:646` | F4 menaruh isian kode akses di beranda. `01:239` menetapkan halaman `/masuk` dengan satu isian kode akses, dan `01:237` hanya memberi beranda tautan "Masuk akun juri" | Pilih satu, lalu samakan `01` bagian 8 atau F4 | selisih | |
| 31 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:17` | Garis potong F4 membolehkan halaman `/putar-ulang` dipotong. F4:328 memasang tautan ke `/putar-ulang` saat kuota habis, F4:840 mewajibkan `/putar-ulang` tampil, dan F2:1272 juga menautkannya | Bila boleh dipotong, tulis pengganti untuk ketiga tempat itu. Bila tidak, hapus kalimat di F4:17 | selisih | |
| 32 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:280` | Tabel pembaruan uji F4 hanya mengubah jumlah kasus, run, dan nilai ditemukan. F3:805 juga menguji jumlah pengantar (4) dan saringan `terbuka` (4 kasus). Dengan satu kasus selisih berat tambahan, keduanya semestinya menjadi 5 | Tambahkan "5 pengantar" dan "saringan `terbuka` 5 kasus" ke F4:280 | selisih | |
| 33 | `2026-12-09-recourse-fase-3-mandat-dan-retur.md:538` | Uji Task 4 memakai `jawab()` "seperti di Task 3", padahal `jawab` didefinisikan lokal di uji penerjemah Task 3 (F3:435). Baru F4:403 memindahkannya ke `tests/bantuan/alur.ts` | Pindahkan `jawab` ke `tests/bantuan/alur.ts` di F3 Task 3, lalu hapus F4:403 | selisih | |
| 34 | `2026-12-09-recourse-fase-3-mandat-dan-retur.md:345` | Untuk mandat `abaikan`, F3 membuat run "dengan pengantarnya, lalu langsung diakhiri". `04:430` menyebut run itu berisi satu catatan dan satu baris `catatan_aksi` tanpa memanggil model, tanpa pengantar | Pilih satu. Tanpa pengantar lebih hemat, dengan pengantar lebih seragam | selisih | |
| 35 | `04-spesifikasi-agen.md:521` | "Untuk selisih berat ditambah biaya ditagih, biaya seharusnya, dan selisih tiap pesanan" bisa dibaca bahwa harga barang dan ongkir ikut sah. F4:116 dan ujinya (F4:173) membuang keduanya | Tulis ulang `04:521`: "Untuk selisih berat: nilai klaim, lalu biaya ditagih, biaya seharusnya, dan selisih tiap pesanan" | selisih | |
| 36 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:841` | Rujukan "`daftar-periksa-pengumpulan.md` bagian pengumpulan" tidak menunjuk bagian tertentu. DP punya "## 2. Yang dikumpulkan pada 6 Januari" (DP:26) dan "## 9. Saat mengumpulkan" (DP:113) | Tulis "bagian 2 dan 9" | selisih | |
| 37 | `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:1503`, `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:779` | Dua perintah memakai versi tak terkunci: `npx shadcn@latest` padahal `01:142` menetapkan 4.24.1, dan `npx license-checker` tanpa versi. Keduanya bertentangan dengan aturan versi terkunci (`01:133`, F4:23) | `npx shadcn@4.24.1 init` dan `npx license-checker@<versi>` | selisih | |

### 3.3 Basi

| No | Letak | Temuan | Usulan | Jenis | Keputusan tim |
|---|---|---|---|---|---|
| 38 | `01-keputusan-teknis.md:146`, `:137`, `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:11`, `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:769` | `01:146` menulis `@google/genai` 3.8.0, `01:137` dan F1:11 menulis 3.8. `package.json` berisi 3.9.0. F4:769 menyalin tabel `01` bagian 4 ke README, sehingga angka basi ikut terbawa | Ganti ke 3.9.0 di `01:137`, `01:146`, F1:11, dan catat di `01` bagian 4 bahwa versi sudah dipasang 13 Desember 2026 | basi | |
| 39 | `01-keputusan-teknis.md:133`, `:138`, `:140`, `:145`, `:148`, `:149` | Tabel versi masih "per 9 Des 2026 [resmi, belum dipasang]" dengan isian "terbaru" dan "ikut templat". Versi terpasang: TypeScript 5.9.3, React 19.3.1, `pg` 8.23.1, `@vercel/functions` 4.0.0, `vite-tsconfig-paths` 6.1.1, `tsx` 4.23.15. `@tailwindcss/turbopack` 4.3.3 (dipakai `next.config.ts`), ESLint 10.17.0, dan `eslint-config-next` 16.5.1 tidak tercatat sama sekali | Isi angka persis dari `package.json` dan tambahkan tiga paket yang belum tercatat | basi | |
| 40 | `01-keputusan-teknis.md:5`, `:154`, `2026-12-09-ide-a-rancangan.md:6`, `04-spesifikasi-agen.md:6` | "Belum ada kode yang ditulis" dan "belum dijalankan". Proyek sudah dibuat dengan `create-next-app` pada 13 Desember 2026 (commit 0ff2aa3), dan `01:266` sendiri sudah menyebut Geist terpasang | Ganti dengan keadaan sekarang, misalnya "Kerangka proyek dibuat 13 Desember 2026. Kode inti belum ditulis" | basi | |
| 41 | `01-keputusan-teknis.md:4` | "Bagian 7 dan 9 diperbarui 13 Desember 2026". Bagian 2 (`01:42`), 4 (`01:131`, `01:160`), dan 12 (`01:376`) juga diubah hari itu | Tulis "Bagian 2, 4, 7, 9, dan 12 diperbarui 13 Desember 2026" | basi | |
| 42 | `02-model-data.md:4` | Dokumen saudara menyebut "`01-keputusan-teknis.md` (konvensi)". Konvensi sudah pindah ke `05` (`01:231`, `05:8`) | Ganti menjadi "`05-aturan-penulisan-kode.md` (konvensi)" | basi | |
| 43 | `2026-12-09-ide-a-rancangan.md:394`, `:522` | Tech stack masih bertanda "[asumsi, lihat bagian 14]", dan keputusan nomor 1 bagian 14 ("Tim bisa TypeScript") masih menunggu dicek. `01:131` menyatakan tech stack ditetapkan tim pada 13 Desember 2026 | Hapus tanda [asumsi] dan tandai nomor 1 bagian 14 sudah diputuskan, dengan rujukan ke `01:131` | basi | |
| 44 | `00-indeks-dokumen.md:115`, `:117` | Dua tenggat sudah lewat: susunan tim "10 Des" dan early bird pendaftaran "berakhir 9 Des". Susunan tim kini issue #2 dengan target M0 14 Desember (RI:13, RI:66) | Perbarui tenggat no. 3 ke 14 Desember (#2), dan tulis status pendaftaran di no. 5 | basi | |
| 45 | `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:101` sampai `:111` | Task 1 langkah 1 sampai 3 sudah dikerjakan (commit 0ff2aa3) tetapi belum dicentang. `vitest.config.ts` di repo memuat `passWithNoTests: true`, yang tidak ada di cuplikan langkah 3 | Centang langkah yang selesai dan samakan cuplikan dengan berkas yang ada. RI:76 sudah mencatatnya untuk #6 | basi | |
| 46 | `2026-12-09-ide-a-rancangan.md:158`, `:378` | Kotak gambar ASCII bergeser setelah nama "Pulih" diganti "Recourse": baris 158 sepanjang 76 karakter dan baris 378 sepanjang 69, sedangkan baris lain di kotaknya 73 dan 66 | Rapikan tanda `-` dan spasi supaya sama panjang | basi | |
| 47 | `2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md:431` | F4 Task 3 "Create: `src/app/api/keluar/route.ts`". Berkas ini sudah dibuat F1 Task 9 (F1:1086) | Pindahkan ke daftar Modify | basi | |
| 48 | `2026-12-09-ide-a-rancangan.md:295`, `:308` | Contoh mandat di rancangan belum disamakan dengan dokumen teknis: `nilai_maks: 150000` (`04:410` dan F3:99 memakai 149999 supaya cocok dengan "di bawah 150 ribu"), dan "4 dari 9 kasus bulan lalu, senilai Rp312.000" (`04:361` dan F3:421 memakai 5 dari 6 kasus, Rp497.000) | Samakan contoh rancangan dengan `04`, atau tandai sebagai ilustrasi | basi | |
| 49 | `2026-12-09-ide-a-rancangan.md:90` (dan 20 baris lain: 93, 96, 137, 423, 424, 474 sampai 478, 500 sampai 505, 513, 515, 524, 525) | Rancangan menulis rentang dengan "s.d." sebanyak 21 kali. `05:225` meminta rentang ditulis dengan "sampai". Rancangan ditulis sebelum `05` ada. Tanda pisah panjang dan sedang tidak ada sama sekali | Ganti "s.d." dengan "sampai" | basi | |

### 3.4 Asumsi terbuka

Menyetujui dokumen berarti menyetujui asumsi ini. Kolom Usulan menyebut kapan asumsi itu terjawab.

| No | Letak | Temuan | Usulan | Jenis | Keputusan tim |
|---|---|---|---|---|---|
| 50 | `00-indeks-dokumen.md:13`, `2026-12-09-ide-a-rancangan.md:529` | Kode inti ditulis anggota tim sendiri sampai panitia menjawab. Tanpa tanda [asumsi], tetapi indeks:11 menyebutnya belum dikonfirmasi tim | Konfirmasi di rapat tahap B. Tetap berlaku sampai jawaban panitia tercatat di `catatan-pemakaian-ai.md` bagian 3 | asumsi | **terima**, dikonfirmasi ketua 13 Des, lalu dilonggarkan oleh jawaban tertulis panitia (#3) |
| 51 | `00-indeks-dokumen.md:128` | [belum diuji] Versi pustaka dan nama model dari dokumentasi 9 Desember 2026. Sebagian sudah terjawab: paket terpasang 13 Desember, dan `@google/genai` ternyata 3.9.0 (temuan 38). Nama model belum | Tandai versi selesai setelah temuan 38 dan 39 diterapkan. Nama model terjawab di F1 Task 10 (#15, #16) | asumsi | |
| 52 | `00-indeks-dokumen.md:129`, `04-spesifikasi-agen.md:571` | [belum diuji] Model cadangan mungkin menolak *thought signature* model utama saat pindah di tengah run | Terjawab di uji model F1 Task 10 | asumsi | |
| 53 | `00-indeks-dokumen.md:130`, `04-spesifikasi-agen.md:566`, `:568` | [belum diuji] SDK menerima `parametersJsonSchema` dari `z.toJSONSchema`, dan nama opsi batas waktu 45 detik. Uji `KlienModel` di F1 belum menguji batas waktu 45 detik | Terjawab di F1 Task 10. Pertimbangkan satu uji untuk batas waktu | asumsi | |
| 54 | `00-indeks-dokumen.md:131` | [belum diuji] Pola `vi.mock` dengan alias jalur dan PGlite untuk uji | Terjawab di F1 Task 2 (#7) | asumsi | |
| 55 | `00-indeks-dokumen.md:132` | [belum diuji] Semua angka uji dihitung tangan dari data benih | Tahap A menghitung ulang angka utama dan hasilnya sama (bagian 2, pemeriksaan 3). Terjawab penuh saat uji emas F1 lulus | asumsi | |
| 56 | `2026-12-09-ide-a-rancangan.md:96`, `:530` | [asumsi: 2 s.d. 4 orang, bisa JavaScript] dan "Tim punya waktu cukup untuk empat minggu penuh" | Terjawab di issue #2 (susunan tim). Bila jam kerja sempit, rancangan:530 menyarankan garis potong 1 dan 2 sejak awal | asumsi | |
| 57 | `2026-12-09-ide-a-rancangan.md:139`, `02-model-data.md:335` | [asumsi] Tenggat klaim selisih berat 7 hari sejak pencairan, toleransi 200 gram, dan bukti wajib `foto_timbangan` | Dicek lewat wawancara seller (#5) atau tetap diberi label asumsi di aplikasi dan proposal | asumsi | |
| 58 | `2026-12-09-ide-a-rancangan.md:368`, `:526` | [asumsi] PasarSim satu repo dan satu deploy dengan Recourse | Sudah dipakai di `01` bagian 5 dan rencana fase. Terima atau tolak di rapat | asumsi | |
| 59 | `2026-12-09-ide-a-rancangan.md:490` | [asumsi, sesuaikan jumlah orang] Pembagian peran | Terjawab di issue #2 | asumsi | |
| 60 | `01-keputusan-teknis.md:126` | [belum diuji] Deployment pratinjau Vercel berpelindung login, sehingga panggilan aplikasi ke PasarSim lewat alamat publiknya gagal | Terjawab saat deploy pertama di #6 | asumsi | |
| 61 | `01-keputusan-teknis.md:227` | [asumsi] Tiga angka pagar biaya (`01:223` sampai `01:225`): 2.000 panggilan LLM per hari untuk seluruh aplikasi, 12 run per toko per hari, dan 300 toko pengunjung baru per hari | Sesuaikan setelah biaya per kasus dari uji model (#15) | asumsi | |
| 62 | `02-model-data.md:328` | [asumsi] `ambang_macet_hari` (1, 3, 5, 7 hari) adalah angka buatan tim | Dicek lewat wawancara seller (#5), atau tetap berlabel `asumsi` | asumsi | |
| 63 | `02-model-data.md:347`, `2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md:389` | [asumsi] Tiga tarif tengah logistik adalah buatan dan "harus diberi label begitu di aplikasi". `TARIF_LOGISTIK` di F1:389 tidak membawa label, dan tidak ada langkah rencana yang menyebut label untuk tarif | Tambahkan label ke `TARIF_LOGISTIK` dan ke tampilan rincian selisih berat (F4 Task 1) | asumsi | |
| 64 | `2026-12-09-ide-a-rancangan.md:523`, `:527`, `:528` | Tiga keputusan rancangan bagian 14 yang belum dicek di tempat lain: marketplace disimulasikan tanpa API asli, antarmuka berbahasa Indonesia, dan nama kerja PasarSim. Nomor lain di bagian 14 sudah tercakup temuan 43, 50, 56, 58, dan indeks bagian 5 no. 4 dan 8 | Terima atau tolak di rapat, lalu tandai bagian 14 sudah dicek | asumsi | |

## 4. Lembar tinjauan (A3)

Nama anggota diisi setelah issue #2. Kolom anggota memakai A sampai D karena jumlah tim masih asumsi 2 sampai 4 orang (temuan 56). Kosongkan kolom yang tidak terpakai.

### 4.1 Semua anggota

| No | Bacaan | Anggota A | Anggota B | Anggota C | Anggota D | Pertanyaan atau keberatan |
|---|---|---|---|---|---|---|
| 1 | Guidebook: ketentuan karya, rubrik, dan sanksi | [ ] | [ ] | [ ] | [ ] | |
| 2 | Rancangan bagian 1 sampai 4, 6, 12, dan 16 | [ ] | [ ] | [ ] | [ ] | |
| 3 | `01` bagian 2 (ringkasan keputusan) dan 11 (yang masih terbuka) | [ ] | [ ] | [ ] | [ ] | |
| 4 | Indeks, terutama bagian 5 (keputusan yang menunggu) dan 6 (belum diuji) | [ ] | [ ] | [ ] | [ ] | |
| 5 | `05` seluruhnya | [ ] | [ ] | [ ] | [ ] | |
| 6 | Rencana fase 1: Global Constraints dan tabel urutan | [ ] | [ ] | [ ] | [ ] | |
| 7 | Rencana fase 2 sampai 4 sekilas | [ ] | [ ] | [ ] | [ ] | |
| 8 | Berkas ini bagian 3: temuan 1 sampai 49 | [ ] | [ ] | [ ] | [ ] | |
| 9 | Berkas ini bagian 3.4: asumsi 50 sampai 64 | [ ] | [ ] | [ ] | [ ] | |

### 4.2 Menurut jalur

| Jalur | Pemilik (diisi setelah #2) | Bacaan | Selesai | Temuan yang paling menyangkut jalur ini | Pertanyaan atau keberatan |
|---|---|---|---|---|---|
| Agen dan backend | | `04` seluruhnya | [ ] | 14, 18, 19, 27, 34, 35, 52, 53 | |
| Agen dan backend | | `02` bagian 3, 4, dan 8 | [ ] | 2, 14, 23 | |
| Agen dan backend | | Rencana fase 1 Task 10 sampai 15 (atau Task 8 sampai 11, 14, 15, temuan 16) | [ ] | 1, 13, 16, 61 | |
| Simulator dan data | | `02` bagian 5 sampai 7 | [ ] | 57, 62, 63 | |
| Simulator dan data | | `03` bagian B sampai D | [ ] | 24, 29 | |
| Simulator dan data | | Rencana fase 1 Task 3 sampai 8 (atau Task 3 sampai 7, 12, 13, temuan 16) | [ ] | 1, 13, 22, 45 | |
| Frontend | | `01` bagian 8 dan 9 | [ ] | 21, 30 | |
| Frontend | | `03` bagian A | [ ] | 15, 20 | |
| Frontend | | Rancangan bagian 6.3 | [ ] | 4, 31 | |
| Ketua tim | | Empat dokumen lomba dan "Pekerjaan nonkode minggu ini" tiap rencana | [ ] | 25, 26, 44, 50, 56 | |

### 4.3 Persetujuan per dokumen (diisi di rapat)

| Dokumen | Temuan terkait | Keputusan (setujui / setujui dengan catatan / tahan) | Tanggal | Catatan |
|---|---|---|---|---|
| `00-indeks-dokumen.md` | 11, 16, 25, 44, 50 sampai 55 | | | |
| Rancangan Ide A | 17, 20, 43, 46, 48, 49, 56 sampai 59, 64 | | | |
| `01-keputusan-teknis.md` | 13, 21, 22, 28, 30, 38 sampai 41, 60, 61 | | | |
| `02-model-data.md` | 14, 23, 42, 57, 62, 63 | | | |
| `03-kontrak-api.md` | 15, 24, 29 | | | |
| `04-spesifikasi-agen.md` | 14, 18, 19, 27, 34, 35, 52, 53 | | | |
| `05-aturan-penulisan-kode.md` | 13 | | | |
| Rencana fase 1 | 1, 4, 13, 22, 23, 24, 37, 38, 45 | | | |
| Rencana fase 2 | 2, 6, 7, 8, 12, 15, 18 sampai 21, 26 | | | |
| Rencana fase 3 | 10, 26, 33, 34 | | | |
| Rencana fase 4 | 3, 4, 5, 9, 10, 28 sampai 32, 35 sampai 38, 47 | | | |

## 5. Catatan untuk tahap B dan C

**Lima temuan yang paling perlu diputuskan lebih dulu**, karena menyangkut fase 1 yang sedang berjalan atau membuat uji dan build gagal:

1. **Temuan 1**, ketergantungan task fase 1 kurang lengkap. Jalur agen bisa mulai Task 8, 9, 10, dan 11 sebelum prasyaratnya ada, dan RI mewarisinya.
2. **Temuan 4**, dua halaman untuk `/`. Build gagal sejak Task 11 fase 1 bila `src/app/page.tsx` templat tidak dihapus.
3. **Temuan 13**, aturan impor `src/inti/` dan `src/db/` tidak cocok dengan kode rencana. Harus diputuskan sebelum fungsi inti pertama (Task 3 dan 4) ditulis.
4. **Temuan 2**, transaksi `ajukan_klaim` tidak mengisi `id_klaim_sim` dan `diajukan_pada`. Papan uang dan langkah sinkronisasi fase 2 bergantung pada kedua kolom itu.
5. **Temuan 3**, uji fase 4 mengharapkan `dana_masuk` tanpa giliran `selesaikan_kasus`. Tiga uji gagal, termasuk uji centang yang dipakai untuk eval.

Temuan 6, 7, 8, dan 9 sejenis temuan 3 (kode uji di rencana yang tidak akan jalan) dan bisa diterima sekaligus.

**Urutan menang saat tahap C.** Menurut indeks bagian 2, rancangan lebih tinggi daripada dokumen teknis, dan dokumen teknis lebih tinggi daripada rencana. Pada temuan 17, 20, dan 48, dokumen teknis tampak lebih baru dan lebih tepat daripada rancangan, jadi tim perlu memilih dengan sadar, bukan mengikuti urutan begitu saja.

**Calon "pindah".** Temuan 13 bisa mengubah struktur folder. Bila diskusinya panjang, jadikan issue baru sesuai rencana issue #1 bagian 6, lalu setujui dokumen dengan catatan.

**Yang tidak bisa diperiksa sepenuhnya di tahap A:**

- Kode belum ada, jadi tidak ada uji yang dijalankan. Temuan 3, 6, 7, dan 8 adalah hasil membaca kode rencana dan perilaku yang dirancang, bukan hasil uji.
- Guidebook tidak ada di repo, jadi klaim yang bersandar padanya (misalnya `01:115` dan rancangan:513) tidak dicek.
- Dokumen lomba hanya dicek untuk tanggal.
- Pemeriksaan 1 dan 5 menilai kecocokan isi, bukan hanya keberadaan nama, jadi ada unsur pertimbangan. Butir yang ragu sudah dibuang atau ditulis sebagai selisih.
- Kebenaran pembantu uji di rencana fase 3 dan 4 hanya dicek untuk nama yang dipakai lintas fase. Interaksi `vi.useFakeTimers` dengan `now()` di PGlite (F4:461 sampai F4:472) dan `dynamic = 'force-static'` di Next.js 16 belum dicek ke dokumentasi.
- Waktu baca adalah perkiraan dari jumlah kata.
