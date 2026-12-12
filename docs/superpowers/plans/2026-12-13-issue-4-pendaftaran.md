# Rencana Eksekusi Issue #4: Catat Pendaftaran Lomba yang Sudah Diterima

- Issue: https://github.com/Diyoncrz18/Recourse/issues/4 (milestone M0 Persiapan, target 14 Desember 2026, label `jenis:nonkode`)
- Disusun: 13 Desember 2026, dengan bantuan AI, dari jawaban ketua tim (Dion) di sesi yang sama
- Pelaksana: tahap A dan C oleh sub session `issue-4`, tahap B oleh Dion. Guidebook menetapkan pendaftaran dilakukan ketua lewat Dashboard Peserta.

## 1. Keadaan per 13 Desember

- **Pendaftaran sudah diterima.** Menurut Dion, status tim di Dashboard Peserta sudah "diterima". Pembayaran tidak perlu diulang.
- **Yang belum ada:**
  - bukti pendaftaran yang tersimpan,
  - nama tim dan nama ketua yang sama persis dengan pendaftaran, tercatat di repo,
  - indeks bagian 5 nomor 5 yang sudah diperbarui. Barisnya masih menyebut early bird, dan ini temuan 44 di berkas tinjauan.
- **Kenapa nama persis penting:** semua berkas karya dinamai `SoftDev_Nama Tim_Nama Ketua Tim_...` (`docs/lomba/daftar-periksa-pengumpulan.md` baris 6). Satu huruf beda berarti berkasnya tidak sesuai ketentuan.
- **Kenapa susunan anggota dicek:** guidebook mengunci susunan anggota saat registrasi ditutup (4 Januari 2027). Anggota yang belum tercantum harus ditambahkan sebelum tanggal itu, atau ia tidak dihitung sebagai anggota.

## 2. Yang dicek Dion di Dashboard Peserta

| No | Yang dicek | Dipakai untuk |
|---|---|---|
| 1 | Status tim "diterima", beserta tanggalnya bila tercantum | Bukti, indeks bagian 5 nomor 5 |
| 2 | Nama tim, persis termasuk huruf besar-kecil dan spasi | Nama berkas pengumpulan, pesan ke panitia (#3) |
| 3 | Nama ketua, persis seperti tertulis | Nama berkas pengumpulan |
| 4 | Empat anggota tercantum: Dion, Jordan, Adit, Adriel | Susunan tim dikunci 4 Januari |
| 5 | Asal sekolah atau perguruan tinggi tiap anggota | Identitas di sampul proposal |
| 6 | Bidang lomba Software Development | Memastikan tidak salah bidang |
| 7 | Tanda terima pembayaran | Bukti |

## 3. Aturan menyimpan bukti

- Tangkapan layar status tim, tanda terima pembayaran, dan dokumen persyaratan (KTM, bukti follow, bukti twibbon) disimpan di folder bersama tim, subfolder `Pendaftaran`.
- Bukti itu **tidak di-commit** ke repo publik, karena memuat data pribadi.
- Yang ditulis di repo hanya status, tanggal, nama tim, nama ketua, nama anggota, asal institusi, dan kalimat "bukti di folder tim, subfolder Pendaftaran".

## 4. Langkah eksekusi

### Tahap A: sub session (13 Desember)

1. Salin rencana ini ke `docs/superpowers/plans/` di worktree, lalu ganti nama cabang worktree menjadi `issue-4-pendaftaran`.
2. Minta persetujuan Dion untuk meng-assign #4 kepadanya (`gh issue edit 4 --add-assignee @me`).
3. Kirim kepada Dion daftar di bagian 2 dalam bentuk yang mudah dijawab, lalu berhenti dan tunggu tahap B.

### Tahap B: Dion (13 atau 14 Desember)

1. Buka Dashboard Peserta dan cek tujuh hal di bagian 2.
2. Simpan buktinya di folder tim sesuai bagian 3.
3. Bila ada anggota yang belum tercantum, tambahkan lewat dashboard atau tanyakan ke narahubung sebelum 4 Januari.
4. Kirim jawaban butir 1 sampai 6 ke sub session. Tanda terima pembayaran cukup disimpan, tidak perlu dikirim.

### Tahap C: sub session, setelah tahap B

1. `docs/00-indeks-dokumen.md` bagian 5 nomor 5: tulis "**Selesai (#4):** status diterima per [tanggal], bukti di folder tim". Baris ini menuntaskan bagian pendaftaran dari temuan 44.
2. `docs/lomba/daftar-periksa-pengumpulan.md`, setelah baris 6: tulis nama tim dan nama ketua yang terdaftar beserta satu contoh nama berkas lengkap, misalnya `SoftDev_<nama tim>_<nama ketua>_Proposal.pdf`.
3. `docs/lomba/kerangka-proposal.md` baris 53: isi nama tim, ketua, anggota, dan asal institusi.
4. Cari penyebutan `[NAMA TIM]` atau `Nama Tim` lain yang perlu diisi, misalnya di `catatan-pemakaian-ai.md` bagian 3 dan README. Pola nama berkas (`SoftDev_Nama Tim_...`) dibiarkan sebagai pola.
5. Tulis catatan #4 di `docs/progres-pengerjaan.md`, satu baris di log bagian 4 `catatan-pemakaian-ai.md`, dan centang bagian 5 rencana ini.
6. Bila Dion memintanya: commit, gabungkan `origin/development` terbaru, selesaikan konflik di berkas progres dan log, lalu buka PR ke `development` dengan `Closes #4`. Setelah PR di-merge, tutup #4 dengan `gh issue close 4 --reason completed`.

## 5. Selesai bila

- [x] Bukti status diterima dan tanda terima pembayaran tersimpan di folder tim, tidak di repo
- [x] Empat anggota terkonfirmasi tercantum di pendaftaran
- [x] Nama tim dan nama ketua yang persis tercatat di `daftar-periksa-pengumpulan.md` dan `kerangka-proposal.md`
- [x] Indeks bagian 5 nomor 5 diperbarui
- [x] Pemakaian AI dicatat di log bagian 4
- [x] Catatan #4 ada di `docs/progres-pengerjaan.md`
- [ ] Issue #4 ditutup setelah PR di-merge ke `development`

## 6. Risiko

- **Nama berkas salah eja** saat pengumpulan 6 Januari. Penahannya adalah nama persis yang tertulis di daftar periksa.
- **Anggota tidak tercantum** baru ketahuan setelah 4 Januari, saat susunan sudah terkunci. Penahannya adalah butir 4 di bagian 2.
- **Data pribadi masuk repo publik.** Penahannya adalah bagian 3. Sebelum commit, `git diff --stat` hanya boleh memuat berkas Markdown.
