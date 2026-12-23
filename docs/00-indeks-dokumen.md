# Indeks Dokumen Recourse

Disusun 9 Desember 2026 untuk lomba Tech League 2026, bidang Software Development. Batas pengumpulan: 6 Januari 2027 pukul 23.59 WIB.

Berkas ini peta untuk seluruh tim: dokumen apa saja yang ada, siapa yang perlu membacanya, dalam urutan apa, dan keputusan apa yang masih menunggu tim.

## 1. Ide dan asumsi

Tim sudah menetapkan Ide A pada 11 Desember 2026, dan nama produknya **Recourse** pada 13 Desember 2026 (sebelumnya bernama kerja "Pulih"). Nama pasar simulasi tetap PasarSim. Rancangan ide lain sudah dihapus dari folder ini supaya fokus.

Satu asumsi awal sudah terjawab.

1. **Kode inti boleh ditulis bersama AI.** Panitia menjawab tertulis bahwa AI boleh ikut menulis kode, termasuk logika inti, asal dideklarasikan (`lomba/catatan-pemakaian-ai.md` bagian 3, dicatat 13 Desember 2026 lewat #3). Sebelum jawaban itu, ketua tim menetapkan kode inti ditulis anggota tim sendiri, jadi rencana per fase memberi tanda tangan fungsi dan uji, bukan isi fungsi. Orang yang meng-commit tetap harus bisa menjelaskan tiap barisnya kepada juri.

Status semua dokumen: **draf, menunggu tinjauan tim.** Dokumen ini disusun dengan bantuan AI dan belum ada satu baris kode pun yang dijalankan untuk mengujinya.

## 2. Alur kerja dokumen

```text
Guidebook lomba
      |
      v
Brainstorming enam ide  -->  Rancangan (spec)  -->  Dokumen teknis  -->  Rencana per fase  -->  Kode
                             apa dan kenapa         bagaimana persisnya   tugas demi tugas
                                    |
                                    +-->  Dokumen lomba (wawancara, proposal, pengumpulan, deklarasi AI)
```

Aturan bila dua dokumen berbeda: rencana kalah dari dokumen teknis, dokumen teknis kalah dari rancangan untuk soal "apa dan kenapa", dan semuanya kalah dari guidebook untuk soal aturan lomba. Perbaiki dokumen yang kalah supaya tidak menyesatkan orang berikutnya.

## 3. Daftar dokumen

### Dasar

| Berkas | Isi | Pembaca |
|---|---|---|
| `software-development.pdf` (folder kerja, di luar repo) | Guidebook resmi lomba | Semua, wajib |
| [2026-12-09-ide-a-rancangan.md](2026-12-09-ide-a-rancangan.md) | Rancangan Recourse: masalah, tujuan, produk, agen, simulator, rencana 4 minggu, risiko, sumber | Semua, wajib |
| `Rancangan Ide A (Recourse).pdf`, `Alur Proses Ide A (Recourse).png` (folder kerja, di luar repo) | Versi PDF rancangan dan gambar alur proses, dibuat ulang 13 Desember dengan nama Recourse | Untuk dibagikan dan untuk bahan diagram proposal |

### Dokumen teknis

| Berkas | Isi | Pembaca utama |
|---|---|---|
| [recourse/01-keputusan-teknis.md](recourse/01-keputusan-teknis.md) | Sembilan catatan keputusan, tech stack dan versi, struktur folder, variabel lingkungan, peta layar, arah desain, hal yang masih terbuka | Semua |
| [recourse/02-model-data.md](recourse/02-model-data.md) | Daftar nilai, tabel Recourse dan PasarSim, data benih dan skenario tertanam, transisi status, papan uang | Backend, simulator dan data |
| [recourse/03-kontrak-api.md](recourse/03-kontrak-api.md) | API Recourse, API seller PasarSim, panel, webhook, alur toko demo, kode galat | Backend, frontend |
| [recourse/04-spesifikasi-agen.md](recourse/04-spesifikasi-agen.md) | Riwayat, jeda dan lanjut, katalog alat, gerbang, mandat, prompt, validator, sinkronisasi, pagar biaya, eval | Agen dan backend |
| [recourse/05-aturan-penulisan-kode.md](recourse/05-aturan-penulisan-kode.md) | Pola aksi, penamaan, TypeScript, validasi, uji, komentar, commit, PR, definisi selesai, aturan menulis teks | Semua, wajib sebelum menulis kode |

`AGENTS.md` dan `CLAUDE.md` di akar repo dibaca otomatis oleh agen AI (Claude Code, Codex, Cursor, dan sejenisnya). Isinya urutan baca sebelum bekerja dan aturan lomba untuk agen, lalu menunjuk ke `05`.

### Rencana pengerjaan

Tiap rencana berisi tugas berurutan dengan berkas, antarmuka, uji bernilai persis, dan langkah bercentang. Tugas bertanda **[inti]** paling mungkin ditanya juri.

| Berkas | Tanggal | Hasil di akhir fase | Tugas |
|---|---|---|---|
| [fase 1: fondasi dan PasarSim](superpowers/plans/2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md) | 9 sampai 15 Des | Proyek ter-*deploy*, simulator pasar, detektor paket hilang, loop agen dengan satu alat | 15 |
| [fase 2: paket hilang](superpowers/plans/2026-12-09-recourse-fase-2-paket-hilang.md) | 16 sampai 22 Des | Satu kasus paket hilang dari temuan sampai dana masuk, dengan kartu persetujuan | 11 |
| [fase 3: mandat dan retur](superpowers/plans/2026-12-09-recourse-fase-3-mandat-dan-retur.md) | 23 sampai 29 Des | Mandat dalam kalimat biasa, klaim atas mandat, retur yang berhenti di batas keras | 9 |
| [fase 4: pengerasan dan rilis](superpowers/plans/2026-12-09-recourse-fase-4-pengerasan-dan-rilis.md) | 30 Des sampai 6 Jan | Pagar biaya, akun demo, putar ulang, pembekuan 3 Januari, pengumpulan | 6 (Task 1 dipotong) |
| [CI/CD ketat](superpowers/plans/2026-12-20-recourse-cicd-ketat.md) | mulai 20 Des | Tiga pemeriksaan wajib (`periksa-kode`, `periksa-alur`, `uji-asap`) dan ruleset di `development` dan `main` | 4 |
| [9router](superpowers/plans/2026-12-24-recourse-9router.md) | mulai 24 Des | Model dipanggil lewat 9router dengan tiga masukan: URL, kunci API, dan nama model. Menggantikan fase 1 Task 10 dan sebagian Task 14 | 6 |

Keempat rencana dipecah menjadi 52 issue GitHub berurutan di [2026-12-13-rencana-issue-github.md](2026-12-13-rencana-issue-github.md). MVP selesai di issue #33. Posisi pengerjaan terakhir, beserta keputusan, jebakan, dan sisa pekerjaan tiap issue yang ditutup, dicatat di [progres-pengerjaan.md](progres-pengerjaan.md).

### Dokumen lomba

| Berkas | Isi | Dipakai kapan |
|---|---|---|
| [lomba/panduan-wawancara-seller.md](lomba/panduan-wawancara-seller.md) | Skrip 50 menit, persetujuan dan privasi, templat catatan, sintesis, keputusan yang dipicu hasilnya | Tidak dipakai: wawancara tidak terlaksana (15 Des) |
| [lomba/sintesis-wawancara.md](lomba/sintesis-wawancara.md) | Hasil #5: wawancara tidak terlaksana, dugaan yang belum tervalidasi, sumber pengganti, dan kalimat keterbatasan untuk proposal | Proposal bagian B, D, dan G |
| [lomba/catatan-pemakaian-ai.md](lomba/catatan-pemakaian-ai.md) | Log pemakaian AI, pertanyaan ke panitia, draf deklarasi | Tiap kali AI dipakai |
| [lomba/kerangka-proposal.md](lomba/kerangka-proposal.md) | Kerangka A sampai I dengan jatah halaman, sumber bahan, dan draf daftar pustaka | 29 Des sampai 5 Jan |
| [lomba/daftar-periksa-pengumpulan.md](lomba/daftar-periksa-pengumpulan.md) | Linimasa, format tiap berkas, pembekuan, persiapan final | 3 sampai 6 Jan, lalu final |

### Yang dibuat selama pengerjaan

Berkas ini belum ada. Rencana per fase menyebut kapan masing-masing dibuat.

| Berkas | Dibuat di | Isi |
|---|---|---|
| `README.md` | Fase 1, final di fase 4 | Sembilan bagian wajib |
| `docs/recourse/hasil-uji-model.md` | Fase 1 Task 10 dan seterusnya | Hasil uji kandidat model, catatan perilaku model di produksi |
| `docs/recourse/hasil-eval.md` | Fase 4 Task 5 | Sepuluh skenario, lima belas kalimat mandat, tabel tolok ukur |
| `docs/lomba/daftar-library.md` | Fase 4 Task 6 | Pustaka dan lisensinya, untuk README dan pitch deck |
| `docs/lomba/naskah-video.md` | Fase 4 Task 7 | Enam adegan video demo |

## 4. Urutan baca

**Semua anggota, hari pertama (kira-kira 90 menit)**
1. Guidebook, terutama ketentuan karya, rubrik, dan sanksi.
2. Rancangan Ide A bagian 1 sampai 4, 6, 12, dan 16.
3. `01-keputusan-teknis.md` bagian 2 (ringkasan keputusan) dan 11 (yang masih terbuka).
4. Berkas ini bagian 5.
5. `recourse/05-aturan-penulisan-kode.md` seluruhnya, sebelum commit kode pertama.

**Menurut jalur kerja**

| Jalur | Baca sesudah itu |
|---|---|
| Agen dan backend | `04` seluruhnya, `02` bagian 3, 4, dan 8, lalu rencana fase 1 Task 10 sampai 15 |
| Simulator dan data | `02` bagian 5 sampai 7, `03` bagian B sampai D, lalu rencana fase 1 Task 3 sampai 8 |
| Frontend | `01` bagian 8 dan 9, `03` bagian A, rancangan bagian 6.3 |
| Ketua tim | Empat dokumen lomba, dan bagian "Pekerjaan nonkode minggu ini" di akhir tiap rencana |

Rencana fase 2 sampai 4 cukup dibaca sekilas sekarang. Baca rinci pada hari pertama fasenya, karena hasil fase sebelumnya bisa mengubahnya.

## 5. Keputusan yang menunggu tim

Diurutkan menurut tenggat. Enam yang pertama berasal dari `01-keputusan-teknis.md` bagian 11.

| No | Keputusan | Tenggat | Kalau terlambat |
|---|---|---|---|
| 1 | Konfirmasi asumsi kode inti di bagian 1 berkas ini. **Diputuskan 13 Des (#3):** dikonfirmasi ketua tim, lalu dilonggarkan oleh jawaban tertulis panitia di nomor 2 | Sebelum mulai | Pembagian kerja bisa salah arah |
| 2 | Kirim pertanyaan ke panitia soal AI dan kode inti. **Tercatat 13 Des (#3):** panitia menjawab tertulis bahwa AI boleh ikut menulis kode, termasuk inti, asal dideklarasikan (`lomba/catatan-pemakaian-ai.md` bagian 3) | Secepatnya | Tim bekerja dengan aturan paling ketat lebih lama dari yang perlu |
| 3 | Susunan tim. **Diputuskan 13 Des (#2):** empat orang, yaitu Dion (ketua), Jordan, Adit, dan Adriel. Semua bisa TypeScript. Tidak ada pemilik jalur tetap: setiap anggota mengambil issue siap bernomor terkecil dan meng-assign dirinya sendiri (`2026-12-13-rencana-issue-github.md` bagian 3 butir 1). Jam kerja fleksibel, tanpa jumlah jam tetap per minggu, jadi garis potong diputuskan dari posisi M1 pada 17 Desember (`2026-12-13-rencana-issue-github.md` bagian 8) | 10 Des | Bila jam kerja sempit, mulai dari garis potong sejak awal |
| 4 | Isi saldo di penyedia model yang dihubungkan ke 9router, atau bertahan di kuota gratis. Jumlahnya dihitung dari hasil uji model | Sesudah rencana 9router Task 5, sebelum #21 dirilis | Demo publik bergantung pada kuota gratis |
| 5 | Pendaftaran lomba. **Selesai (#4):** status diterima per 13 Des 2026, dicek ketua di Dashboard Peserta. Bukti di folder tim, subfolder Pendaftaran. Tim terdaftar `git push --force`, ketua Dion Kobi, empat anggota tercantum. Nama persisnya ada di `lomba/daftar-periksa-pengumpulan.md` | Early bird berakhir 9 Des, reguler sampai 4 Jan | Tidak bisa mengumpulkan |
| 6 | Model utama dan cadangan, dari hasil uji model | Rencana 9router Task 5 | Cara pindah model di tengah run belum pasti |
| 7 | Aturan klaim dicocokkan dengan Seller Centre lewat seller yang diwawancara. **Diputuskan 15 Des (#5):** wawancara tidak terlaksana. Angka diambil dari halaman resmi publik Shopee dan TikTok Shop (PR #58), dan keterbatasannya ditulis di proposal (`lomba/sintesis-wawancara.md`) | 15 Des | Tabel aturan tetap bersumber artikel 2023 dan 2024, dan harus ditulis begitu di proposal |
| 8 | Jenis kasus ketiga tetap selisih berat, diganti, atau dipotong. **Diputuskan 16 Des (#22):** dipotong tanpa pengganti. Recourse menangani paket hilang dan retur (rancangan bagian 6.1) | 16 Des, dikunci | Mengganggu minggu 2 sampai 4 |
| 9 | Selisih berat dikerjakan atau dipotong. **Terjawab 16 Des (#22):** dipotong, #44 dan #48 ditutup | 29 Des | Fase 4 kehabisan waktu untuk pengerasan |
| 10 | Pembekuan fitur | 3 Jan | Tidak ada waktu untuk video, proposal, dan poster |

## 6. Yang belum diuji

Dokumen teknis dan rencana ditulis dari dokumentasi, bukan dari kode yang berjalan. Hal-hal ini bertanda "belum diuji" dan akan terjawab di fase 1:

- Nomor versi pustaka dan nama model diambil dari dokumentasi pada 9 Desember 2026. Cek ulang saat memasang.
- Apakah model cadangan bisa melanjutkan riwayat buatan model utama lewat 9router.
- Perilaku 9router yang dibaca dari kode sumbernya (`recourse/01-keputusan-teknis.md` K-06), terhadap server yang benar-benar berjalan.
- Pola `vi.mock` dengan alias jalur dan PGlite untuk uji.
- Semua angka uji di rencana dihitung dengan tangan dari data benih. Bila uji emas fase 1 memberi angka lain, cari dulu mana yang salah: data benih atau hitungannya.

Bila fase 1 menemukan sesuatu yang berbeda, perbaiki dokumen teknisnya, lalu sesuaikan rencana fase berikutnya sebelum fase itu dimulai.

## 7. Cara memakai rencana

1. Bagi tugas menurut tabel "Urutan dan ketergantungan" di awal tiap rencana.
2. Kerjakan tiap tugas dalam urutan langkahnya: tulis uji, lihat gagal, tulis kode, lihat lulus, commit.
3. Centang langkah di berkas rencana, supaya semua orang tahu posisi terakhir.
4. Di akhir fase, jalankan daftar "Selesai fase N bila". Fase berikutnya tidak dimulai sebelum daftar itu tercentang atau tim sepakat memotong.
5. Catat pemakaian alat AI hari itu di `lomba/catatan-pemakaian-ai.md`.
6. Saat issue selesai, tulis catatannya di `progres-pengerjaan.md` dan perbarui bagian 1 berkas itu.
