# Rencana Eksekusi Issue #1: Tinjau Rancangan, Dokumen Teknis, dan Rencana Fase

- Issue: https://github.com/Diyoncrz18/Recourse/issues/1 (milestone M0 Persiapan, target 14 Desember 2026)
- Disusun: 13 Desember 2026, dengan bantuan AI (dicatat di `docs/lomba/catatan-pemakaian-ai.md`)
- Pelaksana: tahap A dan C oleh sub sesi Claude Code, tahap B oleh semua anggota tim
- Status: tahap A selesai lewat PR #53, lalu issue #1 ditutup pada 13 Desember atas keputusan ketua tim. Tahap B dan C dilanjutkan di issue #54 dengan isi yang sama.

## 1. Tujuan dan batas

Issue ini selesai bila tiap anggota sudah membaca dokumen sesuai urutan baca, status dokumen berubah dari draf menjadi disetujui, dan perubahannya tercatat.

**Persetujuan adalah keputusan tim.** AI menyiapkan bahan tinjauan dan menerapkan keputusan, tetapi tidak menyetujui dokumen atas nama tim. Karena itu pekerjaan dibagi tiga tahap, dan tahap C baru dimulai setelah tim memutuskan di tahap B.

**Yang ditinjau:**

| Dokumen | Baris | Status sekarang | Wajib dibaca |
|---|---|---|---|
| `docs/00-indeks-dokumen.md` | 143 | draf | Semua |
| `docs/2026-12-09-ide-a-rancangan.md` | 580 | ide terpilih tim, isinya belum ditinjau | Semua, bagian 1 sampai 4, 6, 12, 16 |
| `docs/recourse/01-keputusan-teknis.md` | 381 | draf | Semua, bagian 2 dan 11. Frontend: bagian 8 dan 9 |
| `docs/recourse/02-model-data.md` | 539 | draf | Agen dan backend, simulator dan data |
| `docs/recourse/03-kontrak-api.md` | 489 | draf | Simulator dan data, frontend |
| `docs/recourse/04-spesifikasi-agen.md` | 670 | draf | Agen dan backend |
| `docs/recourse/05-aturan-penulisan-kode.md` | 234 | draf | Semua |
| Rencana fase 1 sampai 4 (`docs/superpowers/plans/2026-12-09-*.md`) | 5.594 | tanpa baris status | Fase 1 rinci menurut jalur, fase 2 sampai 4 sekilas |

Dokumen lomba (`docs/lomba/`) di luar issue ini. Ketua tim membacanya lewat urutan baca, dan isinya diperbarui oleh issue nonkode masing-masing.

## 2. Tahap A: pra-tinjau oleh AI (sub sesi, sekitar 1 jam)

Tahap ini hanya menulis satu berkas baru: `docs/tinjauan/2026-12-13-tinjauan-dokumen.md`. Dokumen yang ditinjau tetap seperti adanya sampai tim memutuskan.

**A1. Inventaris.** Salin tabel "Yang ditinjau" di atas ke berkas tinjauan, ditambah perkiraan waktu baca tiap anggota menurut jalurnya.

**A2. Pemeriksaan silang.** Jalankan delapan pemeriksaan ini pada semua dokumen di inventaris:

1. **Nama domain.** Nama tabel, kolom, status, jenis kasus, alat, dan kode galat sama persis di rancangan, `02`, `03`, `04`, dan rencana fase.
2. **Kode galat.** Setiap kode galat yang muncul di `04` dan rencana fase terdaftar di tabel kode galat `03-kontrak-api.md`.
3. **Angka.** Angka yang muncul di lebih dari satu dokumen sama nilainya: jumlah kebocoran tertanam, Rp947.000 ditemukan, Rp313.000 hangus, 150 pesanan benih, tenggat aturan klaim, ambang macet, dan batas pagar biaya.
4. **Tanggal.** Target fase (15, 22, 29 Desember), pembekuan 3 Januari, dan pengumpulan 6 Januari sama di indeks, rancangan, rencana fase, rencana issue, dan dokumen lomba.
5. **Rujukan bagian.** Setiap rujukan seperti "`04` bagian 7" atau "rancangan bagian 6.3" menunjuk bagian yang ada dan isinya cocok.
6. **Versi.** Versi di `01-keputusan-teknis.md` bagian 4 sama dengan `package.json`.
7. **Asumsi terbuka.** Semua tanda [asumsi] dan [belum diuji] dikumpulkan menjadi satu daftar, karena menyetujui dokumen berarti menyetujui asumsinya.
8. **Aturan menulis.** Tanpa tanda pisah panjang dan sedang, sesuai `05` bagian 16.

Setiap temuan ditulis di tabel berikut:

| No | Letak | Temuan | Usulan | Jenis | Keputusan tim |
|---|---|---|---|---|---|
| 1 | `berkas.md:baris` | Apa yang berbeda atau salah | Perubahan yang diusulkan | salah / selisih / asumsi / basi | (diisi di tahap B) |

Arti jenis: **salah** bertentangan dengan sumber yang lebih tinggi menurut indeks bagian 2 dan perbaikannya jelas. **selisih** berarti dua dokumen berbeda dan tim perlu memilih. **asumsi** adalah tanda [asumsi] atau [belum diuji] yang menunggu persetujuan. **basi** berarti rujukan, versi, atau tanggal yang sudah tidak berlaku.

**A3. Lembar tinjauan.** Di berkas yang sama, buat tabel centang per anggota dan per jalur mengikuti indeks bagian 4, dengan kolom "Pertanyaan atau keberatan". Nama anggota diisi tim setelah #2.

**Tahap A selesai bila:** kedelapan pemeriksaan sudah dijalankan pada semua dokumen di inventaris, setiap temuan punya letak berkas dan baris, dan lembar tinjauan siap diisi. Sub sesi lalu berhenti dan melaporkan jumlah temuan per jenis serta lima temuan terpenting.

## 3. Tahap B: tim membaca dan memutuskan (manusia, 14 Desember)

1. Tiap anggota membaca sesuai urutan baca, mencentang barisnya di lembar tinjauan, dan menulis pertanyaan atau keberatan. Mulai dari bagian yang paling sering ditanya: ringkasan keputusan, yang masih terbuka, dan Global Constraints rencana fase 1.
2. Rapat singkat 30 sampai 45 menit. Setiap temuan dan setiap asumsi diberi keputusan: **terima**, **tolak**, atau **pindah** ke issue lain (sebut nomornya).
3. Ketua tim mengisi kolom "Keputusan tim", lalu meminta sub sesi menjalankan tahap C.

Membaca tidak menahan pekerjaan lain. Issue #6 tidak bergantung pada #1, jadi anggota yang mengambilnya boleh mulai setelah selesai membaca bagiannya sendiri.

## 4. Tahap C: menerapkan keputusan (sub sesi, setelah tahap B)

1. Terapkan setiap temuan berkeputusan **terima**, dokumen demi dokumen. Bila dua dokumen berbeda, yang kalah menurut indeks bagian 2 yang diubah.
2. Temuan berkeputusan **pindah** ditulis di berkas tinjauan beserta nomor issue tujuannya.
3. Ubah baris status di `01` sampai `05` menjadi `Status: **disetujui tim** pada <tanggal> (issue #1)`, dan kalimat "Status semua dokumen" di indeks bagian 1. Rencana fase tidak punya baris status, jadi persetujuannya dicatat di berkas tinjauan.
4. Berkas tinjauan menjadi catatan perubahan: setiap temuan punya keputusan dan, bila diterima, letak perubahannya.
5. Tulis satu baris di `docs/lomba/catatan-pemakaian-ai.md` dan catatan issue #1 di `docs/progres-pengerjaan.md` (bagian 3 baru, bagian 1 ditulis ulang).
6. Commit di cabang `issue-1-tinjau-dokumen` dan buka PR ke `development`, hanya setelah user memintanya. Badan PR memuat `Closes #1`. Setelah PR di-merge, tutup #1 dengan `gh issue close 1`, karena `development` bukan cabang default (`05` bagian 14).

## 5. Selesai bila

- [ ] Lembar tinjauan memuat centang semua anggota
- [ ] Setiap temuan dan asumsi punya keputusan tim
- [ ] `grep -rn "draf untuk ditinjau tim" docs/recourse docs/00-indeks-dokumen.md` tidak menemukan apa pun
- [ ] Pemakaian AI tercatat di `catatan-pemakaian-ai.md`
- [ ] Catatan issue #1 ada di `progres-pengerjaan.md`
- [ ] PR tahap C di-merge ke `development`, dan issue #1 ditutup

## 6. Risiko

- **Tinjauan memakan waktu M1.** M1 ditargetkan 15 Desember dan sudah tertinggal. Batasi tahap B pada 14 Desember, dan pindahkan temuan yang butuh diskusi panjang ke issue baru daripada menahan persetujuan.
- **Temuan yang mengubah arsitektur** tidak diselesaikan di issue ini. Catat sebagai issue baru, setujui dokumen dengan catatan itu, lalu lanjutkan.
- **Susunan tim (#2) belum ada.** Lembar tinjauan memakai nama jalur dulu, dan nama orang diisi setelah #2 selesai.
