# AGENTS.md

Recourse adalah agen AI yang mengejar dana seller marketplace sampai kembali, dengan gerbang persetujuan pemilik toko. Bentuknya web app Next.js 16 untuk lomba Tech League 2026. Fitur dibekukan 3 Januari 2027, dan karya dikumpulkan 6 Januari 2027.

## Mulai di sini

Sebelum menulis, mengubah, atau menyarankan kode, kerjakan langkah ini berurutan:

1. **Baca `docs/00-indeks-dokumen.md`.** Langkah ini selesai bila kamu tahu dokumen mana yang mengatur permintaan ini.
2. **Baca `docs/progres-pengerjaan.md`**: bagian 1 dan tiga catatan teratas di bagian 3. Langkah ini selesai bila kamu tahu issue terakhir yang ditutup, sisa pekerjaan yang ditinggalkannya, dan jebakan yang sudah dicatat.
3. **Pegang satu issue.** Pekerjaan kode berangkat dari satu issue GitHub, dibaca dengan `gh issue view <nomor>`. Bila user tidak menyebut nomornya, usulkan issue siap bernomor terkecil: terbuka, belum di-assign, dan semua issue di bagian "Butuh"-nya sudah ditutup (`docs/2026-12-13-rencana-issue-github.md` bagian 3 butir 1). Setelah user setuju, assign user ke issue itu dengan `gh issue edit <nomor> --add-assignee @me` sebelum membuat cabang. Langkah ini selesai bila nomor issue, labelnya, dan task rencana fasenya diketahui, dan issue itu ter-assign ke user.
4. **Baca task rencana fase** yang ditautkan issue itu sampai habis, termasuk Interfaces, uji, dan semua langkahnya.
5. **Baca `docs/recourse/05-aturan-penulisan-kode.md`.** Semua aturan menulis kode, uji, commit, dan PR ada di sana, termasuk pola aksi.
6. **Baca dokumen teknis yang disentuh tugas ini**:
   - tabel, kolom, status, data benih: `docs/recourse/02-model-data.md`
   - endpoint, kode galat, webhook: `docs/recourse/03-kontrak-api.md`
   - loop agen, alat, gerbang, mandat, prompt: `docs/recourse/04-spesifikasi-agen.md`
   - struktur folder, halaman, warna, huruf: `docs/recourse/01-keputusan-teknis.md` bagian 5, 8, dan 9
7. **Untuk API Next.js**, baca `node_modules/next/dist/docs/` yang sesuai versi terpasang. Next.js 16 berbeda dari versi lama yang mungkin kamu ingat.

Pekerjaan yang hanya menyentuh dokumen cukup langkah 1 dan 2, ditambah aturan menulis di `05` bagian 16.

## Aturan lomba

Guidebook mengizinkan AI untuk brainstorming, dokumentasi, debugging, dan refactoring, dan melarang pihak luar tim menulis logika inti. Aturan tim lengkapnya ada di `docs/lomba/catatan-pemakaian-ai.md` bagian 2.

- **Issue berlabel `inti`**: peranmu menjelaskan, menelusuri galat, meninjau, dan merapikan kode yang sudah ditulis anggota tim. Anggota tim yang menulis isi fungsinya. Bila diminta menulis isinya, ingatkan aturan ini lalu tawarkan penjelasan atau tinjauan. Aturan ini berlaku sampai jawaban tertulis panitia tercatat di bagian 3 berkas yang sama.
- **Setiap sesi yang memakai AI** menambah satu baris di log bagian 4 `catatan-pemakaian-ai.md` pada hari itu juga.

## Selesai

Pekerjaan kode selesai bila daftar "Definisi selesai" di `05` bagian 15 terpenuhi. Laporkan perintah yang dijalankan beserta hasilnya, dan sebut apa yang belum dicek.

**Setiap issue yang selesai wajib dicatat** di `docs/progres-pengerjaan.md` sebelum kamu melaporkannya selesai: satu catatan baru di bagian 3 dan bagian 1 yang ditulis ulang, dengan format di bagian 2 berkas itu. Sesi berikutnya hanya tahu apa yang kamu tulis di sana, jadi isi dengan yang tidak terlihat dari git: keputusan, beda dari rencana, jebakan, dan sisa pekerjaan.

Bila sesi berhenti di tengah issue, centang langkah rencana fase yang sudah selesai, supaya sesi berikutnya bisa melanjutkan dari langkah pertama yang belum tercentang.

## Batas tindakan

- Cabang kerja dibuat dari `development`, dan PR menuju `development`. `main` adalah produksi dan hanya menerima rilis dari `development` (`05` bagian 14).
- Commit, push, membuka PR, serta membuat atau menutup issue hanya dilakukan bila user memintanya.
- Pesan commit dan badan PR tanpa trailer atau baris atribusi alat AI.
- Rahasia hanya ada di `.env.local`, yang tidak pernah di-commit.

## Menulis

- Bahasa Indonesia untuk jawaban, dokumen, komentar, pesan commit, dan teks antarmuka.
- Tanpa tanda pisah panjang (em dash) dan tanda pisah sedang (en dash). Gantinya titik, koma, titik dua, atau kurung.
