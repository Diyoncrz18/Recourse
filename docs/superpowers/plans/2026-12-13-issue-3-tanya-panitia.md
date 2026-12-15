# Rencana Eksekusi Issue #3: Pertanyaan Batas AI ke Panitia dan Konfirmasi Asumsi Kode Inti

- Issue: https://github.com/Diyoncrz18/Recourse/issues/3 (milestone M0 Persiapan, target 14 Desember 2026, label `jenis:nonkode`)
- Disusun: 13 Desember 2026, dengan bantuan AI, dari jawaban ketua tim (Dion) di sesi yang sama
- Pelaksana: tahap A dan C oleh sub session `issue-3`, tahap B oleh Dion. Guidebook menetapkan ketua sebagai wakil tim dalam komunikasi dengan panitia, jadi pesannya dikirim Dion.

## 1. Keadaan per 13 Desember

- **Draf pertanyaan** ada di `docs/lomba/catatan-pemakaian-ai.md` bagian 3: empat pertanyaan, dengan `[NAMA TIM]` belum diisi. Tabel pengirimannya masih kosong.
- **Asumsi kode inti sudah dikonfirmasi** ketua tim pada 13 Desember: kode issue berlabel `inti` ditulis anggota tim sendiri sampai ada jawaban tertulis dari panitia. Ini menutup indeks bagian 1 ("belum dikonfirmasi tim") dan temuan 50 di `docs/tinjauan/2026-12-13-tinjauan-dokumen.md`.
- **Kanal:** narahubung bidang Software Development di guidebook halaman 13, lewat WhatsApp. Guidebook menyebut narahubung untuk urusan pendaftaran, pembayaran, dan verifikasi. Bila pertanyaan aturan karya diarahkan ke kanal lain, ikuti arahannya.
- **Dasar di guidebook:** AI boleh dipakai sebatas alat bantu dan wajib dideklarasikan di Surat Pernyataan Orisinalitas (Ketentuan Karya nomor 6). Pihak di luar tim dilarang mengerjakan logika inti, rancangan antarmuka utama, atau arsitektur. Yang belum jelas: apakah alat AI dihitung sebagai "pihak di luar tim".

## 2. Isi pesan

Pesan tetap pendek, karena dibaca di WhatsApp. Perubahan dari draf di bagian 3:

1. `[NAMA TIM]` diganti nama tim yang sama persis dengan pendaftaran (ditanyakan ke Dion, atau diambil dari hasil #4 bila sudah ada).
2. Pertanyaan 2 dipertajam: apakah alat AI dihitung sebagai pihak di luar tim untuk logika inti, rancangan antarmuka utama, dan arsitektur.
3. Pertanyaan 1, 3, dan 4 dipertahankan. Jumlahnya tetap paling banyak empat, supaya mudah dijawab satu per satu.
4. Disediakan dua bentuk: kutipan Markdown di bagian 3 (arsip), dan teks polos siap salin tanpa tanda Markdown (untuk WhatsApp).

Nomor narahubung tidak ditulis di repo. Cukup rujuk "guidebook halaman 13".

## 3. Langkah eksekusi

### Tahap A: sub session (13 Desember)

1. Salin rencana ini ke `docs/superpowers/plans/` di worktree, lalu ganti nama cabang worktree menjadi `issue-3-tanya-panitia`.
2. Minta persetujuan Dion untuk meng-assign #3 kepadanya (`gh issue edit 3 --add-assignee @me`).
3. Tanyakan nama tim yang terdaftar kepada Dion.
4. Rapikan pesan di `catatan-pemakaian-ai.md` bagian 3 sesuai bagian 2 rencana ini.
5. Tulis konfirmasi asumsi:
   - `docs/00-indeks-dokumen.md` bagian 1: ganti kalimat "belum dikonfirmasi tim" menjadi "dikonfirmasi ketua tim 13 Desember 2026 (#3), berlaku sampai jawaban tertulis panitia tercatat di `catatan-pemakaian-ai.md` bagian 3".
   - Temuan 50 di berkas tinjauan, kolom keputusan: "Diterima, dikonfirmasi ketua 13 Des (#3)".
6. Berikan teks polos siap salin kepada Dion, lalu berhenti dan tunggu tahap B.

### Tahap B: Dion (Senin 14 Desember, jam kerja)

1. Kirim pesan dari nomor WhatsApp ketua yang terdaftar ke narahubung Software Development.
2. Simpan tangkapan layar pesan terkirim di folder bersama tim, bukan di repo, karena memuat nomor telepon.
3. Beri tahu sub session tanggal dan jam pengiriman.

### Tahap C: sub session, setelah tahap B

1. Isi tabel di bagian 3: tanggal kirim, "WhatsApp ke narahubung Software Development", jawaban "menunggu".
2. Tulis catatan #3 di `docs/progres-pengerjaan.md`, satu baris di log bagian 4 `catatan-pemakaian-ai.md`, dan centang bagian 4 rencana ini.
3. Bila Dion memintanya: commit, gabungkan `origin/development` terbaru, selesaikan konflik di berkas progres dan log, lalu buka PR ke `development` dengan `Closes #3`. Setelah PR di-merge, tutup #3 dengan `gh issue close 3 --reason completed`.

### Tahap D: saat jawaban datang (boleh setelah #3 ditutup)

1. Simpan tangkapan layar jawaban di folder tim. Tulis ringkasan jawaban dan tanggalnya di tabel bagian 3.
2. Ubah aturan sesuai isi jawaban:

| Jawaban panitia | Yang diubah |
|---|---|
| AI boleh ikut menulis kode, termasuk inti, asal dideklarasikan | `catatan-pemakaian-ai.md` bagian 2 butir 2, `AGENTS.md` bagian "Aturan lomba", indeks bagian 1, dan rencana issue bagian 8 butir 3. Butir 3 (setiap baris dipahami orang yang meng-commit) tetap berlaku |
| Boleh untuk kode biasa, tetapi inti tetap ditulis tim | Aturan tidak berubah. Kata "sampai panitia menjawab" diganti rujukan ke jawaban tertulis itu |
| Tidak boleh | Aturan tidak berubah dan berlaku sampai final |
| Diarahkan ke kanal lain, atau jawabannya tidak tegas | Kirim ulang lewat kanal yang ditunjuk, lalu catat keduanya |

3. Perubahan tahap D masuk lewat PR kecil ke `development`.
4. **Bila tidak dibalas:** kirim satu pengingat sopan pada Rabu 16 Desember. Bila sampai Jumat 18 Desember tetap tidak ada jawaban, catat "tidak dijawab". Aturan ketat lalu berlaku sampai final, dan deklarasi ditulis lengkap.

## 4. Selesai bila

- [ ] Pesan terkirim, dan tanggal serta kanalnya tercatat di `catatan-pemakaian-ai.md` bagian 3. Pesan ini tidak dikirim: ketua tim sudah bertanya dan mendapat jawaban tertulis sebelum #3. Kanalnya tercatat, tanggalnya menunggu tangkapan layar
- [x] Konfirmasi asumsi kode inti tertulis di indeks bagian 1 dan temuan 50
- [ ] Tangkapan layar pesan tersimpan di folder tim, tidak di repo
- [x] Pemakaian AI dicatat di log bagian 4
- [x] Catatan #3 ada di `docs/progres-pengerjaan.md`
- [ ] Issue #3 ditutup setelah PR di-merge ke `development`

Jawaban panitia bukan syarat menutup #3. Jawaban itu dicatat di tahap D kapan pun datangnya.

## 5. Risiko

- **Jawaban lisan lewat telepon.** Tulis ringkasannya sendiri, lalu minta narahubung mengonfirmasinya lewat chat supaya ada bukti tertulis.
- **Jawaban melonggarkan aturan,** tetapi juri final tetap menilai kepemilikan kode. Setiap anggota tetap harus bisa menjelaskan kode yang di-commit.
- **Data pribadi bocor ke repo.** Nomor telepon dan tangkapan layar hanya disimpan di folder tim.
