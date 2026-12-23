# Recourse: Rencana Issue GitHub

- Disusun: 13 Desember 2026, dengan bantuan AI (dicatat di `lomba/catatan-pemakaian-ai.md`)
- Status: issue #1 sampai #52, 5 milestone, dan 10 label sudah dibuat di GitHub pada 13 Desember 2026. Isi dan urutannya masih boleh diubah tim lewat #1.
- Sumber: empat rencana fase di `superpowers/plans/`, rancangan bagian 12 (jadwal dan garis potong), dan `00-indeks-dokumen.md` bagian 5 (keputusan yang menunggu tim).

## 1. Ringkasnya

Pengerjaan dipecah menjadi **52 issue** dalam **5 milestone**. Satu issue kode sama dengan satu task di rencana fase. Issue dikerjakan berurutan dari #1. MVP selesai di #33.

| Milestone | Issue | Jumlah | Kode | Nonkode | Target |
|---|---|---|---|---|---|
| M0 Persiapan | #1 sampai #5 | 5 | 0 | 5 | 14 Des |
| M1 MVP 1: Fondasi dan PasarSim | #6 sampai #22 | 17 | 15 | 2 | 15 Des (lihat bagian 8) |
| M2 MVP 2: Paket hilang ujung ke ujung | #23 sampai #33 | 11 | 11 | 0 | 22 Des |
| M3 Mandat dan retur | #34 sampai #44 | 11 | 9 | 2 | 29 Des |
| M4 Pengerasan dan rilis | #45 sampai #52 | 8 | 8 | 0 | beku 3 Jan, kumpul 6 Jan |
| **Total** | | **52** | **43** | **9** | |

- **MVP (#1 sampai #33): 33 issue**, terdiri dari 26 issue kode dan 7 issue nonkode.
- **Sesudah MVP (#34 sampai #52): 19 issue.** Empat di antaranya boleh dipotong (bagian 6).
- 43 issue kode berasal dari 42 task rencana fase. Task 4 fase 4 dipecah menjadi dua issue karena hanya separuhnya yang boleh dipotong.

## 2. Arti MVP di sini

MVP adalah keadaan di akhir #33: **satu kasus paket hilang berjalan di produksi dari ditemukan sampai dana masuk.** Detektor menemukan paket hilang di PasarSim. Agen menyusun rencana, memanggil alat, dan meminta bukti yang kurang. Gerbang menahan pengajuan klaim sampai pemilik memutuskan lewat kartu perbandingan. Pasar memutuskan, dan seluruh langkahnya terbaca di jejak.

Pada titik ini semua syarat wajib agen di guidebook sudah terlihat: pemanggilan alat, pemecahan tugas (`buat_rencana`), gerbang persetujuan manusia, dan bukan chatbot.

MVP belum cukup untuk dikumpulkan. Rancangan bagian 12 menyebut mandat dan kasus retur dengan batas keras sebagai bagian yang tidak boleh dipotong, jadi M3 tetap wajib. Pengerasan di M4 (pagar biaya dan reset demo) juga wajib supaya demo tahan dipakai juri.

## 3. Cara memakai

1. **Mengambil issue.** Tidak ada pemilik jalur tetap, dan issue tidak di-assign di depan (keputusan #2). **Issue siap** adalah issue terbuka yang belum di-assign dan semua issue di kolom "Butuh"-nya sudah ditutup.
   - **Cari issue siap bernomor terkecil.** `gh issue list --state open --search "no:assignee sort:created-asc" --limit 10` menampilkan issue yang belum di-assign. Mulai dari nomor terkecil, cek kolom "Butuh"-nya, dan lewati yang belum siap. Sampai #54 memutuskan temuan 1 di `docs/tinjauan/2026-12-13-tinjauan-dokumen.md`, cek juga baris "Consumes" task rencana fase untuk #13, #14, #15, dan #17, karena kolom "Butuh" keempatnya belum lengkap.
   - **Assign diri sendiri sebelum membuat cabang**, lewat tombol "assign yourself" atau `gh issue edit <nomor> --add-assignee @me`. Assign berarti mulai mengerjakan hari itu.
   - **Satu issue kode per orang** pada satu waktu. Issue nonkode dan issue keputusan boleh dipegang bersamaan dengan issue kode.
   - **Dua orang meng-assign issue yang sama:** yang tercatat lebih dulu di linimasa issue yang melanjutkan, dan orang kedua mengambil issue siap berikutnya.
   - **Berhenti sebelum selesai:** centang langkah rencana yang sudah selesai, push cabang, tulis posisi terakhir sebagai komentar di issue, lalu lepas assign dengan `gh issue edit <nomor> --remove-assignee @me`.
   - **Tidak ada issue kode yang siap:** ambil issue nonkode yang siap, atau tinjau PR yang menunggu.
   - **Assign tanpa kabar:** issue yang di-assign tanpa cabang, commit, atau komentar baru selama 24 jam ditanyakan di grup tim. Bila tetap tidak ada jawaban sampai hari berikutnya, ketua boleh melepas assign-nya.
   - **#4 (pendaftaran)** dikerjakan ketua, karena pendaftaran atas nama ketua.
   - **Kolom "Jalur"** hanya menunjukkan bagian kode dan dokumen yang perlu dibaca, bukan pemilik issue.
2. **Satu issue, satu cabang, satu PR.** Nama cabang `issue-<nomor>-<ringkas>`, misalnya `issue-8-aturan-klaim`, dibuat dari `development`. PR menuju `development` dan badannya memuat `Closes #<nomor>`. PR hanya bisa di-merge sesudah tiga pemeriksaan CI lulus dan disetujui satu anggota lain (`05` bagian 14). Setelah PR di-merge, issue ditutup manual karena `development` bukan cabang default (`05` bagian 14). Pesan commit mengikuti gaya repo, misalnya `feat(sim): ...`, dan tanpa baris atribusi AI.
3. **Isi issue kode** cukup merujuk task di rencana fase. Langkah, berkas, antarmuka, dan uji sudah ada di sana, jadi tidak disalin ke issue.
4. **Akhir milestone.** Daftar "Selesai fase N bila" dari rencana fase disalin ke deskripsi milestone. Milestone berikutnya baru dimulai setelah daftar itu tercentang atau tim sepakat memotong.
5. **Issue nonkode** boleh dipegang bersamaan dengan satu issue kode (butir 1). Issue keputusan ditaruh tepat di titik keputusan itu dibutuhkan.
6. **Nomor sudah cocok.** GitHub memakai satu urutan nomor untuk issue dan PR. Ke-52 issue dibuat sekaligus pada 13 Desember sebelum ada PR, jadi nomor di GitHub sama dengan nomor di sini. Issue atau PR baru di luar daftar ini mendapat nomor #53 ke atas.

## 4. Label dan milestone

| Label | Arti |
|---|---|
| `jenis:kode` | Ada kode dan uji. Selesai lewat PR |
| `jenis:nonkode` | Pekerjaan tanpa kode: wawancara, pendaftaran, proposal |
| `jenis:keputusan` | Keputusan tim yang harus dicatat sebelum issue sesudahnya dimulai |
| `jalur:agen-backend` | Loop agen, alat, gerbang, mandat, detektor |
| `jalur:simulator-data` | PasarSim, data benih, aturan klaim |
| `jalur:frontend` | Halaman, kartu, papan uang, jejak |
| `jalur:semua` | Melibatkan semua jalur atau tidak punya jalur tetap |
| `inti` | Task bertanda [inti] di rencana. Paling mungkin ditanya juri, jadi orang yang meng-commit harus bisa menjelaskan tiap barisnya |
| `mvp` | Issue #1 sampai #33 |
| `garis-potong` | Boleh dilewati bila waktu sempit. Urutan pemotongannya di bagian 6 |

Milestone mengikuti tabel bagian 1. Tanggal target diambil dari rencana fase.

## 5. Daftar issue

Kolom "Rencana" menunjuk task di rencana fase: F1 sampai F4 berarti fase 1 sampai 4, T berarti task. Kolom "Selesai bila" hanya memuat hasil yang bisa dicek. Semua issue kode juga wajib lulus `npm test`, `npm run typecheck`, dan `npm run lint`.

### M0 Persiapan (target 14 Des)

| No | Judul | Rencana | Jalur | Label lain | Butuh | Selesai bila |
|---|---|---|---|---|---|---|
| 1 | Tinjau rancangan, dokumen teknis, dan rencana fase | Indeks bagian 4 | semua | nonkode | - | Tiap anggota membaca sesuai urutan baca. Status dokumen berubah dari draf menjadi disetujui, dan perubahan dicatat |
| 2 | Tetapkan susunan tim dan pemilik tiap jalur | Indeks 5 no. 3 | semua | keputusan | - | Susunan tim, jam kerja, dan aturan mengambil issue tercatat di indeks bagian 5 dan bagian 3 berkas ini |
| 3 | Kirim pertanyaan batas AI ke panitia dan konfirmasi asumsi kode inti | Indeks 5 no. 1 dan 2 | semua | nonkode | - | Pertanyaan terkirim dan tanggalnya tercatat di `catatan-pemakaian-ai.md`. Jawabannya dicatat di berkas yang sama saat datang |
| 4 | Selesaikan pendaftaran lomba | Indeks 5 no. 5 | semua | nonkode | - | Bukti pendaftaran tersimpan. Registrasi reguler ditutup 4 Jan, targetnya minggu ini |
| 5 | Wawancara 3 sampai 5 seller dan cocokkan aturan klaim | Panduan wawancara | simulator-data | nonkode | - | `dicek_pada` di tabel aturan diperbarui paling lambat 15 Des. Sintesis selesai 22 Des |

### M1 MVP 1: Fondasi dan PasarSim (target 15 Des)

| No | Judul | Rencana | Jalur | Label lain | Butuh | Selesai bila |
|---|---|---|---|---|---|---|
| 6 | Lengkapi kerangka: galat API, endpoint kesehatan, LICENSE, proyek Supabase, dan deploy Vercel | F1 T1 | semua | | - | `/api/kesehatan` di produksi menjawab `{"ok":true}`. Langkah 1 sampai 3 dan sebagian langkah 9 sudah ada di commit `0ff2aa3` |
| 7 | Skema basis data, migrasi, bantuan uji, dan uji batas modul | F1 T2 | semua | | 6 | Migrasi jalan di Supabase, dan `/api/kesehatan` ikut memeriksa basis data |
| 8 | Aturan klaim | F1 T3 | simulator-data | inti | 7 | Tabel aturan terisi di Supabase |
| 9 | Kalkulator nilai klaim | F1 T4 | simulator-data | inti | 8 | Uji kalkulator lulus |
| 10 | Data benih PasarSim | F1 T5 | simulator-data | | 8 | Uji benih lulus |
| 11 | PasarSim: toko, otentikasi, jam, dan API baca | F1 T6 | simulator-data | | 7, 10 | Delapan Route Handler baca lulus uji |
| 12 | PasarSim: klaim, keputusan otomatis, dan maju jam | F1 T7 | simulator-data | | 9, 11 | Klaim yang menunggu diputuskan saat jam dimajukan, dan ganti ruginya tercatat |
| 13 | Detektor paket hilang | F1 T8 | agen-backend | inti | 9, 10 | Enam kebocoran tertanam di data benih ditemukan beserta nilainya |
| 14 | Klien PasarSim dan sesi toko demo | F1 T9 | agen-backend | | 11 | `POST /api/demo` membuat toko demo dan sesinya |
| 15 | Uji model dan klien model | F1 T10 | agen-backend | inti | 6 | `docs/recourse/hasil-uji-model.md` berisi model terpilih dan perkiraan biaya per kasus |
| 16 | Putuskan saldo Gemini serta model utama dan cadangan | Indeks 5 no. 4 dan 6 | semua | keputusan | 15 | Keputusan tercatat di indeks bagian 5 dan `01-keputusan-teknis.md` bagian 11 |
| 17 | Sinkronisasi, "Periksa sekarang", dan dasbor minimal | F1 T11 | agen-backend, frontend | inti | 13, 14, 15 | Di produksi, "Coba demo" menampilkan Rp947.000 ditemukan dan Rp313.000 hangus |
| 18 | Webhook: tanda tangan, pengirim, dan penerima | F1 T12 | simulator-data | | 12, 17 | Webhook bertanda tangan sah diterima, yang palsu ditolak |
| 19 | Panel PasarSim | F1 T13 | simulator-data, frontend | | 12, 18 | Di produksi, "Hilangkan paket" memunculkan kasus baru di dasbor lewat webhook |
| 20 | Riwayat dan pemanggilan tertunda | F1 T14 | agen-backend | inti | 7 | Uji riwayat lulus |
| 21 | Loop agen dasar | F1 T15 | agen-backend | inti | 15, 17, 20 | Di produksi, loop menulis rencana dan memanggil alat baca dengan model sungguhan |
| 22 | Kunci jenis kasus ketiga | Indeks 5 no. 8 | semua | keputusan | 5 | Tetap selisih berat, diganti, atau dipotong. Dicatat paling lambat 16 Des. **Hasilnya: dipotong** |

### M2 MVP 2: Paket hilang ujung ke ujung (target 22 Des)

| No | Judul | Rencana | Jalur | Label lain | Butuh | Selesai bila |
|---|---|---|---|---|---|---|
| 23 | Model cadangan dan bantuan uji alur | F2 T1 | agen-backend | | 21 | Run pindah ke model cadangan saat model utama gagal |
| 24 | Pustaka bukti | F2 T2 | simulator-data | | 21 | Empat foto contoh tanpa data pribadi, dan uji bukti lulus |
| 25 | API bukti dan halaman bukti | F2 T3 | frontend | | 24 | Halaman `/bukti` bisa mengunggah berkas dan memakai foto contoh |
| 26 | Alat aturan, hitung, dan bukti | F2 T4 | agen-backend | | 23, 24 | Empat alat terdaftar di katalog dan lulus uji |
| 27 | Jeda dan lanjut dengan `minta_bukti` | F2 T5 | agen-backend | inti | 25, 26 | Run berhenti menunggu bukti, lalu lanjut setelah pemilik memenuhinya |
| 28 | Validator teks klaim dan `susun_klaim` | F2 T6 | agen-backend | inti | 23 | Teks klaim yang memuat angka di luar hitungan kode ditolak |
| 29 | Gerbang, kartu, dan `ajukan_klaim` | F2 T7 | agen-backend | inti | 27, 28 | `ajukan_klaim` selalu lewat gerbang dan menghasilkan kartu |
| 30 | Keputusan izin dan kartu perbandingan | F2 T8 | agen-backend, frontend | inti | 29 | Setujui, Ubah, dan Tolak berjalan di produksi dengan model sungguhan |
| 31 | Tindak lanjut keputusan pasar | F2 T9 | agen-backend | inti | 30 | Klaim diterima, ditolak, dan banding ditangani sampai dana masuk |
| 32 | Pemompa dan "Jalankan ulang" | F2 T10 | frontend | | 30 | Run maju selama tab terlihat dan berhenti saat tab disembunyikan |
| 33 | Jejak, papan lengkap, dan halaman kasus | F2 T11 | frontend | | 31 | Adegan pertama demo berjalan di produksi. **MVP selesai**: skenario 1, 3, 4, 7, dan 8 di `04-spesifikasi-agen.md` bagian 15 mencapai akhir yang diharapkan |

### M3 Mandat dan retur (target 29 Des)

| No | Judul | Rencana | Jalur | Label lain | Butuh | Selesai bila |
|---|---|---|---|---|---|---|
| 34 | Draf proposal bagian B, C, D, dan tangkapan layar | Kerangka proposal | semua | nonkode | 33 | Draf tiga bagian ada, dan tangkapan layar dasbor, kartu, serta jejak tersimpan. Mulai 23 Des, berjalan paralel |
| 35 | Mandat inti dan gerbang lengkap | F3 T1 | agen-backend | inti | 33 | Gerbang memakai ketiga pemeriksaan sisanya |
| 36 | Mandat ditegakkan | F3 T2 | agen-backend | inti | 35 | Aksi di dalam mandat dijalankan tanpa kartu dan tercatat dengan `mandat_id` |
| 37 | Penerjemah, uraian, dan uji mandat | F3 T3 | agen-backend | inti | 35, 36 | Lima belas kalimat mandat sudah dijalankan dengan model sungguhan dan hasilnya tercatat |
| 38 | API dan halaman mandat, "dikerjakan agen sendiri" | F3 T4 | frontend | | 36, 37 | Adegan mandat berjalan di produksi |
| 39 | Retur: API PasarSim, detektor, dan `ambil_retur` | F3 T5 | simulator-data | | 33 | Retur tertanam terdeteksi, dan angka di uji lama sudah diperbarui |
| 40 | `periksa_foto` dan bukti meragukan | F3 T6 | agen-backend | garis-potong | 36, 39 | Catatan pemeriksaan foto tampil di kartu |
| 41 | `tanggapi_retur` dan batas keras | F3 T7 | agen-backend | inti | 39 | Retur selalu berhenti di kartu, juga saat alasan retur berisi perintah untuk agen |
| 42 | Tanya agen | F3 T8 | agen-backend, frontend | | 33 | Pemilik bisa bertanya dari kartu dan jawabannya masuk jejak |
| 43 | Koreksi menjadi aturan | F3 T9 | frontend | garis-potong | 38 | Penolakan pemilik memunculkan tawaran mandat |
| 44 | Putuskan selisih berat dikerjakan atau dipotong | Indeks 5 no. 9 | semua | keputusan | 22 | Keputusan tercatat paling lambat 29 Des. **Ditutup 16 Des, terjawab di #22** |

### M4 Pengerasan dan rilis (beku 3 Jan, kumpul 6 Jan)

| No | Judul | Rencana | Jalur | Label lain | Butuh | Selesai bila |
|---|---|---|---|---|---|---|
| 45 | Pagar biaya | F4 T2 | agen-backend | | M3 | Batas panggilan LLM, run per toko, dan toko baru ditegakkan, dan keadaannya tampil di layar |
| 46 | Kedaluwarsa, akun tetap, dan reset demo | F4 T3 | agen-backend, frontend | | 45 | Dua akun tetap bisa dipakai bersamaan, dan reset di satu akun tidak mengganggu akun lain |
| 47 | Beranda publik dan jembatan ke dunia nyata | F4 T4 langkah 7 dan 8 | frontend | | M3 | Beranda tampil saat basis data dan Gemini dimatikan |
| 48 | Selisih berat | F4 T1 | simulator-data, agen-backend | inti, garis-potong | 44 | **Dipotong 16 Des (#22)** |
| 49 | Putar ulang | F4 T4 langkah 1 sampai 6 | frontend | garis-potong | 47 | `/putar-ulang` tampil saat basis data dan Gemini dimatikan |
| 50 | Eval dan cek kesehatan | F4 T5 | semua | | 45, 46 | Sepuluh skenario eval sudah dijalankan terhadap produksi, dan hasilnya tercatat apa adanya di `docs/recourse/hasil-eval.md` |
| 51 | README final dan pembekuan `v1.0.0` | F4 T6 | semua | | 45 sampai 50 | Tag `v1.0.0` pada 3 Jan, dan README sudah dicoba di mesin bersih |
| 52 | Paket pengumpulan | F4 T7 | semua | | 51 | Video, proposal, poster, dan surat orisinalitas terkumpul sebelum pukul 15.00 WIB pada 6 Jan |

## 6. Garis potong

Urutan pemotongan mengikuti rancangan bagian 12. Yang paling atas dipotong lebih dulu.

| Urutan | Yang dipotong | Issue | Gantinya |
|---|---|---|---|
| 1 | Impor berkas ekspor asli | Tidak ada issue | Memang tidak ada di rencana fase |
| 2 | Jenis kasus ketiga. **Dipotong 16 Des (#22)** | #48 | Angka uji kembali ke angka fase 3 (8 kasus, 4 run, ditemukan Rp947.000) |
| 3 | Koreksi menjadi aturan | #43 | Mandat tetap ditulis lewat halaman `/mandat` |
| 4 | Putar ulang publik | #49 | Halaman penjelasan dan video. Tautan ke `/putar-ulang` di pita pagar biaya (#45) ikut dihapus |
| 5 | Pembacaan foto oleh model | #40 | Foto ditampilkan ke pemilik tanpa komentar agen. Pagar biaya di #45 melewati `foto.ts` |

Issue yang dipotong ditutup dengan alasan "dipotong", bukan dihapus, dan pemotongannya dicatat di proposal.

## 7. Perbedaan dengan rencana fase

1. **Fase 4 diurutkan ulang supaya yang wajib lebih dulu.** Rencana fase 4 menaruh selisih berat di Task 1. Selisih berat (#48) dipotong pada 16 Desember (#22), jadi fase 4 mulai dari pagar biaya dan semua issue M4 memakai angka uji fase 3.
2. **Task 4 fase 4 dipecah dua**: beranda (#47, wajib) dan putar ulang (#49, boleh dipotong). Uji `tests/app/halaman-publik.test.ts` ikut dibagi menurut halamannya. Pita pagar biaya di #45 menautkan ke `/putar-ulang`, jadi tautan itu baru hidup setelah #49.
3. **Task 1 fase 1 (#6) sebagian sudah selesai** di commit `0ff2aa3`: proyek Next.js, dependensi berversi terkunci, `vitest.config.ts`, `.env.example`, dan README sementara. Sisanya galat API, endpoint kesehatan, `LICENSE`, serta proyek Supabase dan Vercel.
4. **Sembilan issue nonkode ditambahkan** dari indeks bagian 5 dan bagian "Pekerjaan nonkode" di tiap rencana fase.

## 8. Risiko jadwal

- **M1 sudah tertinggal.** Rencana fase 1 menargetkan 15 task selesai pada 15 Desember, padahal per 13 Desember baru sebagian #6 yang selesai. Bila M1 belum selesai pada 17 Desember, tim mulai memakai garis potong sejak awal, seperti saran indeks bagian 5 nomor 3.
- **Tanggal M2 sampai M4 tidak digeser**, karena pembekuan 3 Januari dan pengumpulan 6 Januari tidak bisa dimundurkan.
- **AI boleh ikut menulis issue bertanda `inti`**, sesuai jawaban tertulis panitia yang dicatat di #3, dan ini bisa mempercepat M1. Setiap pemakaiannya dicatat, dan anggota yang meng-commit harus bisa menjelaskan tiap barisnya.
