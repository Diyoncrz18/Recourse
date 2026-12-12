# Recourse: Progres Pengerjaan

Ingatan bersama proyek. Setiap anggota tim dan setiap agen AI membaca berkas ini di awal sesi, dan menulisnya setiap kali menutup issue. Dengan begitu sesi berikutnya, termasuk sesi AI yang tidak ingat percakapan sebelumnya, tahu posisi terakhir tanpa menebak.

Status issue sendiri (terbuka, tertutup, siapa yang memegang) dibaca langsung dari GitHub. Berkas ini mencatat yang **tidak** terlihat di GitHub dan git: apa yang sekarang berfungsi, keputusan yang diambil saat mengerjakan, beda dari rencana, jebakan, dan sisa pekerjaan.

## 1. Posisi sekarang

Diperbarui terakhir: 13 Desember 2026, sebelum issue pertama ditutup.

- **Milestone aktif:** M0 Persiapan, lalu M1 MVP 1
- **Issue terakhir ditutup:** belum ada
- **Issue yang siap dikerjakan:** #1 sampai #5 (nonkode, tanpa ketergantungan) dan #6 (kode, tanpa ketergantungan)
- **Yang sudah ada di repo:**
  - Kerangka Next.js 16 dengan dependensi berversi terkunci, `vitest.config.ts`, `.env.example`, dan README sementara (commit `0ff2aa3`). Ini sebagian dari #6.
  - Dokumen rancangan, `01` sampai `05`, empat rencana fase, rencana 52 issue, `AGENTS.md`, dan `CLAUDE.md`
- **Belum ada:** `LICENSE`, `src/bersama/galat.ts`, endpoint kesehatan, proyek Neon, deploy Vercel, dan semua kode di `src/` selain halaman bawaan
- **Penghalang terbuka:** jawaban panitia soal AI dan kode inti (#3), susunan tim (#2), saldo Gemini (#16)
- **Risiko jadwal:** M1 ditargetkan 15 Desember. Bila belum selesai pada 17 Desember, tim mulai memakai garis potong (`2026-12-13-rencana-issue-github.md` bagian 8)

## 2. Cara menulis

**Kapan:** setiap kali sebuah issue selesai, di PR yang sama dengan pekerjaannya, sebelum PR di-merge. Issue nonkode dan issue keputusan juga dicatat. Issue yang dipotong dicatat dengan alasannya.

**Yang ditulis:**

1. Satu catatan baru di bagian 3, paling atas, memakai format di bawah.
2. Bagian 1 ditulis ulang supaya sesuai keadaan setelah issue ini ditutup. Issue yang siap dikerjakan dihitung ulang dari kolom "Butuh" di `2026-12-13-rencana-issue-github.md`.

**Format catatan:**

```markdown
### #<nomor> <judul issue> (<tanggal selesai>)

- **PR:** #<nomor PR>, dikerjakan oleh <nama>, dengan bantuan AI: <ya, untuk apa / tidak>
- **Sekarang berfungsi:** <satu sampai tiga kalimat, dilihat dari luar: endpoint, halaman, perintah, atau uji yang lulus>
- **Keputusan saat mengerjakan:** <pilihan yang tidak tertulis di rencana, beserta alasannya. "Tidak ada" bila semua mengikuti rencana>
- **Beda dari rencana:** <nama fungsi, berkas, atau angka uji yang berubah, dan bagian rencana yang sudah ikut diperbarui. "Tidak ada" bila sama>
- **Jebakan:** <hal yang menghabiskan waktu dan akan menjebak orang berikutnya: perilaku pustaka, galat yang menyesatkan, urutan perintah>
- **Sisa:** <pekerjaan yang sengaja belum dikerjakan, masing-masing dengan nomor issue tujuannya. "Tidak ada" bila tuntas>
```

**Ukuran:** paling banyak sepuluh baris per catatan. Rincian yang lebih panjang ditaruh di PR, lalu catatan cukup menautkannya.

**Di tengah issue:** posisi terakhir terbaca dari langkah yang tercentang di rencana fase. Centang setiap langkah begitu selesai, supaya sesi yang terputus bisa dilanjutkan dari langkah pertama yang belum tercentang.

**Bentrok saat merge:** simpan semua catatan dari kedua sisi, lalu tulis ulang bagian 1 dari keadaan issue di GitHub (`gh issue list --state all`).

## 3. Catatan per issue

Terbaru di atas. Belum ada issue yang ditutup.
