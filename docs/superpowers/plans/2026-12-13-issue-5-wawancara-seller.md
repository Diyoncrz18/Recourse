# Rencana Eksekusi Issue #5: Wawancara Seller dan Pencocokan Aturan Klaim

- Issue: https://github.com/Diyoncrz18/Recourse/issues/5 (milestone M0 Persiapan, label `jenis:nonkode` dan `jalur:simulator-data`)
- Disusun: 13 Desember 2026, dengan bantuan AI, dari jawaban ketua tim (Dion) di sesi yang sama
- Pelaksana: tahap A dan bagian tulis-menulis oleh sub session `issue-5`. Rekrutmen dan wawancara oleh seluruh anggota. Dion meng-assign #5 sebagai koordinator, karena anggota lain belum menerima undangan repo.
- Panduan wawancara (skrip, persetujuan, templat catatan, sintesis) sudah ada di `docs/lomba/panduan-wawancara-seller.md`. Rencana ini mengatur cara menjalankannya dalam sembilan hari.

## 1. Keadaan per 13 Desember (Minggu)

- **Belum ada kontak seller,** dan tidak ada anggota yang punya toko online. Jadi aturan klaim tidak bisa dicek lewat Seller Centre milik sendiri.
- **Tiga tenggat bergantung pada issue ini:**
  - Selasa 15 Des: aturan klaim dicek (indeks bagian 5 nomor 7).
  - Rabu 16 Des: jenis kasus ketiga dikunci (#22).
  - Selasa 22 Des: sintesis selesai.
- **Urutan issue yang macet:** #22 mencantumkan #5 di "Butuh", padahal #5 baru selesai 22 Desember dan #22 harus diputuskan 16 Desember. Karena itu #5 dibagi dua titik periksa (bagian 3).

## 2. Tujuan riset

1. Mengecek tiga dugaan di panduan bagian 1: seller merasakan rugi dari paket hilang, retur, dan potongan, dan mereka tidak mengejarnya karena repot dan tenggatnya pendek.
2. Mencocokkan aturan klaim di `docs/recourse/02-model-data.md` bagian 6.1 dengan sumber resmi yang berlaku sekarang.
3. Mengumpulkan bahan untuk #22 (jenis kasus ketiga), #44 (selisih berat), temuan tinjauan 57 dan 62 (angka asumsi selisih berat dan `ambang_macet_hari`), dan proposal bagian B.

**Metode:**
- Cek sumber resmi publik, untuk tujuan 2. Ini bisa langsung jalan tanpa seller.
- Wawancara semi-terstruktur 45 sampai 55 menit dengan 3 sampai 5 seller, untuk tujuan 1 dan 3. Kriterianya di panduan bagian 2.

## 3. Jadwal dan titik periksa

| Hari | Kegiatan | Oleh |
|---|---|---|
| Min 13 Des | Tahap A: cek sumber resmi publik, draf pesan ajakan, perbarui teks persetujuan | Sub session |
| Sen 14 Des | Setiap anggota menghubungi minimal 4 calon seller. Satu anggota membuka setiap URL hasil tahap A dan mencocokkan isinya | Semua anggota |
| Sel 15 Des | **Titik periksa 1:** `02-model-data.md` bagian 6.1 diperbarui. Komentar "hasil sementara" ditulis di #5 dan #22 | Sub session dan pemeriksa URL |
| Rab 16 Des | #22 diputuskan memakai hasil sementara | Pengambil #22 |
| 15 sampai 20 Des | Wawancara 3 sampai 5 seller, dua pasangan pewawancara bisa jalan bersamaan. Catatan dirapikan paling lambat satu jam setelah tiap wawancara | Semua anggota |
| Sen 21 Des | Pengelompokan temuan per tema, lalu tabel sintesis panduan bagian 7 diisi | Tim, dibantu sub session |
| Sel 22 Des | **Titik periksa 2:** sintesis selesai, keputusan panduan bagian 8 dijalankan, #5 ditutup | Tim dan sub session |

- **Pengecualian untuk #22:** #22 boleh diambil setelah komentar titik periksa 1 ada di #5, walaupun #5 belum ditutup. Pengecualian ini ditulis juga sebagai komentar di #22.
- **Bila wawancara kurang dari 3 sampai Minggu 20 Des:** lanjut dengan yang sudah ada, lalu tulis kekurangannya sebagai keterbatasan di proposal bagian G (panduan bagian 9). Temuan tidak boleh dikarang.

## 4. Cek aturan klaim dari sumber resmi publik

**Yang dicari**, sesuai tabel pencocokan di panduan bagian 5 dan risiko rancangan bagian 16:
- batas hari klaim tiap jasa kirim di tabel 6.1, dan sejak kapan batas itu dihitung,
- rumus ganti rugi tanpa dan dengan asuransi, plafonnya, dan bukti yang diminta,
- kompensasi otomatis Shopee (risiko 5),
- batas menanggapi retur dan banding retur di TikTok Shop Indonesia (risiko 3),
- jalur dan batas klaim selisih berat (risiko 4).

**Sumber:**

| Sumber | Label | Dipakai untuk `dicek_pada` |
|---|---|---|
| Halaman resmi Shopee Indonesia (Pusat Edukasi Penjual, Pusat Bantuan) | `resmi` | Ya |
| Halaman resmi TikTok Shop Indonesia (Seller Center, akademi penjual) | `resmi` | Ya |
| Blog, berita, video pihak ketiga | `sekunder` | Tidak |

**Aturannya:**
- Setiap angka disertai URL dan tanggal halaman diperbarui bila tercantum.
- Angka yang tidak ditemukan ditulis "tidak ditemukan", tidak ditebak.
- `dicek_pada` baru diisi setelah anggota tim membuka sendiri URL-nya dan mencocokkan isinya (Senin 14 Des). Pencarian AI saja tidak cukup.
- Keterangan kolom `dicek_pada` di `02-model-data.md` ("diisi saat tim mengecek ke Seller Centre") diubah menjadi "diisi saat tim mengecek ke sumber resmi platform". Pengecekan lewat Seller Centre seller yang diwawancara tetap dilakukan sebagai konfirmasi, bila seller mengizinkan (pertanyaan 23).

**Hasilnya ditulis di satu tempat**, yaitu `02-model-data.md` bagian 6.1: nilai yang berubah, URL, `dicek_pada`, dan label sumber.
- Bila ada nilai yang berbeda, uji rencana fase 1 Task 3 yang memuat angka itu ikut diperbarui.
- Isi `src/bersama/aturan-benih.ts` ditulis anggota tim lewat #8, karena #8 berlabel `inti`.

## 5. Mencari seller tanpa kontak

Target corong: minimal 16 calon dihubungi untuk mendapat 3 sampai 5 wawancara [asumsi: tingkat setuju 20 sampai 30%].

| Urutan | Saluran | Catatan |
|---|---|---|
| 1 | Keluarga, teman, dan kenalan tiap anggota yang berjualan online | Teman dekat hanya jadi penghubung ke seller lain, bukan responden |
| 2 | Usaha kecil di sekitar kampus dan kos yang juga berjualan di Shopee atau TikTok Shop | Datang langsung, bawa pesan ajakan versi lisan |
| 3 | Grup komunitas seller dan UMKM (Facebook, Telegram, WhatsApp) | Minta izin admin sebelum mengunggah ajakan |
| 4 | Chat langsung ke toko kecil lewat marketplace | Tingkat balasnya rendah. Dipakai bila saluran 1 sampai 3 kurang, paling banyak 10 pesan, tidak berulang |
| 5 | Rujukan dari seller yang sudah diwawancara (pertanyaan 32) | Mulai dari wawancara pertama |

- **Rekap calon** (nama, kontak, saluran, status) disimpan di folder tim, tidak di repo.
- **Imbalan kecil** untuk responden, misalnya pulsa, adalah keputusan tim [ISI: ya atau tidak, dan nilainya]. Panduan tidak mewajibkannya.

## 6. Privasi dan pemakaian AI

- Teks persetujuan di panduan bagian 4 menjanjikan "catatan ini hanya dipakai tim kami". Bila AI ikut merangkum catatan, janji itu harus disebut. Tambahkan satu kalimat: "Catatan tanpa nama bisa kami rangkum dengan bantuan alat AI." Catatan seller yang menolak dirangkum tim tanpa AI.
- AI tidak menghubungi seller, tidak ikut wawancara, dan tidak menerima rekaman atau catatan mentah. Yang boleh diberikan ke AI hanya catatan yang sudah memakai kode S1 sampai S5, tanpa nama orang, nama toko, atau data pembeli.
- Catatan mentah, rekaman, dan rekap calon tidak di-commit. Yang masuk repo hanya sintesis tanpa nama di `docs/lomba/sintesis-wawancara.md`.

## 7. Langkah eksekusi

### Tahap A: sub session (13 Desember)

1. Salin rencana ini ke `docs/superpowers/plans/` di worktree, lalu ganti nama cabang worktree menjadi `issue-5-wawancara-seller`.
2. Minta persetujuan Dion untuk meng-assign #5 kepadanya (`gh issue edit 5 --add-assignee @me`).
3. Cek sumber resmi publik sesuai bagian 4. Tulis hasilnya sebagai tabel di catatan sub session (bukan di `02` dulu): yang dicek, nilai kita, nilai di sumber, URL, tanggal halaman.
4. Tambahkan bagian baru "Pesan ajakan" di panduan bagian 2. Isinya pesan WhatsApp pendek (lomba mahasiswa, tidak menjual apa pun, kira-kira 45 menit, daring atau tatap muka) dan versi lisannya.
5. Tambahkan kalimat persetujuan soal AI di panduan bagian 4 (bagian 6 rencana ini).
6. Laporkan tabel sumber resmi dan pesan ajakan kepada Dion, lalu berhenti dan tunggu tahap B.

### Tahap B: tim (14 Desember)

1. Setiap anggota menghubungi minimal 4 calon seller dan mencatatnya di rekap calon.
2. Satu anggota membuka setiap URL dari tahap A dan menandai mana yang cocok dan mana yang tidak. Nama anggota itu dikirim ke sub session.
3. Tim memutuskan soal imbalan responden.

### Tahap C: sub session, titik periksa 1 (15 Desember)

1. Perbarui `02-model-data.md` bagian 6.1 dari hasil yang sudah dicocokkan anggota: nilai, URL, `dicek_pada`, label, dan keterangan kolom `dicek_pada`. Bila ada angka yang berubah, perbarui juga uji di rencana fase 1 Task 3.
   - **Keputusan Dion, 13 Desember** (setelah tahap A menemukan angka 6.1 tidak cocok di hampir semua baris):
     - Tenggat paket hilang dihitung sejak paket dijemput kurir (status 'Dikirim' di sumber), bukan sejak `estimasi_tiba`. `04` bagian 12 ikut diubah.
     - Waktu masukan skenario 6.3 digeser supaya tenggat relatif T0 tetap sama (A1128 T0+2, A1131 T0+3), sehingga alur demo di rencana fase 2 sampai 4 tidak berubah. A1124 dibiarkan dikirim 3 hari sebelum estimasi tibanya, jadi tenggatnya menjadi T0+21 hari. Urutan tenggat ketiga kasus terbuka tetap sama.
   - **Status 14 Desember.** Tahap B dinyatakan selesai oleh ketua tim pada 14 Desember 2026, tanpa catatan pencocokan per URL. Baris `resmi` di 6.1 memakai `dicek_pada = 2026-12-14`, dan baris `asumsi` dibiarkan kosong. Hasil titik periksa 1 masuk PR sendiri ke `development` dengan `Refs #5` (keputusan Dion: "Ya, PR sendiri").
     - `jnt` dan `ninja` tidak tercantum di halaman Shopee. Keduanya tetap dipakai dengan `label_sumber = 'asumsi'`.
     - Perubahan susulan (`02` bagian 3.2 dan 6.3, `04` bagian 12, uji rencana fase 1 sampai 4) dikerjakan di tahap ini juga, lalu masuk PR butir 3.
2. Tulis komentar "hasil sementara" di #5 dan #22: aturan yang berubah, jumlah wawancara sejauh ini, dan apa yang diketahui soal selisih berat. Di #22 sebutkan bahwa #22 boleh diambil sebelum #5 ditutup.
3. Bila Dion memintanya, hasil titik periksa 1 boleh masuk PR sendiri ke `development` (tanpa `Closes`), supaya pengambil #8 memakai angka terbaru.

### Tahap D: tim (15 sampai 20 Desember)

**Status 15 Desember: tidak dijalankan.** Tim tidak menemukan seller yang bisa diwawancarai, dan ketua tim memutuskan menggantinya dengan catatan keterbatasan. Tahap E langsung menulis keterbatasan itu di `docs/lomba/sintesis-wawancara.md`, tanpa catatan S1 sampai S5. Langkah 1, 2, dan 4 tahap E tidak berlaku.

1. Jalankan wawancara sesuai panduan bagian 3 sampai 5, berpasangan: satu bertanya, satu mencatat.
2. Rapikan catatan memakai templat panduan bagian 6, paling lambat satu jam setelah wawancara, dengan kode S1, S2, dan seterusnya.
3. Simpan catatan dan rekaman di folder tim.

### Tahap E: sintesis (21 dan 22 Desember)

1. Tim mengelompokkan pengamatan dari semua catatan per tema: kebocoran yang dialami, alasan tidak mengejar, aturan klaim, sikap terhadap alat. Kutipan terkuat ditandai.
2. Sub session menyusun `docs/lomba/sintesis-wawancara.md` dari catatan tanpa nama: tabel panduan bagian 7, tiga sampai lima temuan beserta jumlah seller yang mendukungnya, temuan yang berlawanan dengan dugaan, dan kutipan tanpa nama. Tidak ada persentase.
3. Jalankan keputusan panduan bagian 8. Keputusan yang milik issue lain (#22, #44, mode mandat) ditulis sebagai komentar di issue itu.
4. Kalimat mandat yang diucapkan seller (pertanyaan 27) ditambahkan ke sintesis sebagai bahan uji penerjemah mandat.
5. Tulis catatan #5 di `docs/progres-pengerjaan.md`, satu baris di log bagian 4 `catatan-pemakaian-ai.md`, dan centang bagian 8 rencana ini.
6. Bila Dion memintanya: commit, gabungkan `origin/development` terbaru, selesaikan konflik di berkas progres dan log, lalu buka PR ke `development` dengan `Closes #5`. Setelah PR di-merge, tutup #5 dengan `gh issue close 5 --reason completed`.

## 8. Selesai bila

- [x] `02-model-data.md` bagian 6.1 memuat URL sumber resmi dan `dicek_pada` yang dicocokkan anggota tim (15 Des). Catatan: tahap B dinyatakan selesai oleh ketua tim pada 14 Desember 2026, tanpa catatan pencocokan per URL.
- [x] Komentar hasil sementara ada di #5 dan #22 (15 Des). Catatan: dipasang 14 Desember 2026.
- [x] Minimal 3 wawancara selesai, atau kekurangannya tertulis sebagai keterbatasan. Catatan: 0 wawancara. Ketua tim memutuskan pada 15 Desember 2026 menggantinya dengan keterbatasan, karena tidak ada seller yang bisa diwawancarai.
- [x] `docs/lomba/sintesis-wawancara.md` selesai tanpa nama, nama toko, atau data pembeli (22 Des). Catatan: selesai 15 Desember, berisi keterbatasan dan sumber pengganti.
- [x] Keputusan panduan bagian 8 dijalankan atau diteruskan ke issue yang memilikinya. Catatan: tabelnya di sintesis bagian 4. Jenis kasus ketiga diteruskan ke #22 dan #44 lewat PR penutup #5.
- [x] `git diff --stat` pada PR tidak memuat catatan mentah, rekaman, atau rekap calon
- [x] Pemakaian AI dicatat di log bagian 4
- [x] Catatan #5 ada di `docs/progres-pengerjaan.md`
- [x] Issue #5 ditutup setelah PR di-merge ke `development`. Catatan: PR #60 di-merge sebagai `c771c12` dan #5 ditutup pada 15 Desember 2026.

## 9. Risiko

| Risiko | Penahan |
|---|---|
| Tidak ada seller yang mau sampai 20 Desember | Sumber resmi publik sudah menjawab tujuan 2. Tujuan 1 ditulis sebagai keterbatasan, bukan dikarang |
| Halaman publik berbeda dari Seller Centre | Label sumber jujur, lalu dikonfirmasi lewat pertanyaan 23 bila seller mengizinkan |
| AI salah membaca halaman resmi | Setiap angka dicocokkan anggota dengan membuka URL-nya sebelum `dicek_pada` diisi |
| Data pembeli terlihat saat seller membuka aplikasinya | Aturan panduan bagian 4: catat seperlunya dengan tangan, tanpa foto |
| Wawancara bentrok dengan issue kode (#6 dan #7) | Wawancara diambil anggota yang sedang tidak memegang issue kode |
| Temuan dibesar-besarkan di proposal | Tulis jumlah seller apa adanya, tanpa persentase (panduan bagian 9) |
