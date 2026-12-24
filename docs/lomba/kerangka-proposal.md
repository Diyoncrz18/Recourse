# Kerangka Proposal Teknis

Untuk: penulis proposal. Mulai diisi akhir fase 3 (29 Desember 2026), selesai 5 Januari 2027.
Sumber aturan: guidebook Tech League 2026. Sumber isi: `docs/2026-12-09-ide-a-rancangan.md` (disebut "rancangan") dan `docs/recourse/01` sampai `04`.

Berkas ini kerangka, bukan proposal. Tiap bagian memuat: jatah halaman, apa yang wajib ada, dari mana bahannya, dan penanda `[ISI: ...]` untuk hal yang hanya bisa diisi tim. Kalimat proposalnya ditulis tim sendiri dengan suara tim.

## 1. Aturan format

| Hal | Aturan |
|---|---|
| Kertas | A4 potret |
| Margin | Kiri 4 cm. Atas, kanan, bawah 3 cm |
| Huruf | Times New Roman. Judul 14 pt, isi 12 pt |
| Spasi | 1,5, rata kiri-kanan |
| Panjang isi | Paling banyak 10 halaman |
| Daftar pustaka | Paling banyak 1 halaman, gaya IEEE |
| Lampiran | Paling banyak 5 halaman. Wajib 3 sampai 6 tangkapan layar, tiap gambar berketerangan satu baris |
| Potongan kode | Paling banyak 10 baris per blok, Courier New 10 pt |
| Berkas | PDF, paling besar 10 MB, bernama `SoftDev_Nama Tim_Nama Ketua Tim_Proposal` |

Berkas yang tidak sesuai format dikurangi 5 poin. Siapkan dokumen dengan pengaturan ini sejak baris pertama, jangan diformat belakangan.

## 2. Jatah halaman

Dengan 12 pt dan spasi 1,5, satu halaman memuat kira-kira 300 sampai 350 kata tanpa gambar. Sepuluh halaman itu sempit, jadi tiap bagian diberi jatah.

| Bagian | Jatah | Bobot rubrik yang dilayani |
|---|---|---|
| B. Latar belakang masalah | 1,5 halaman | Masalah dan solusi (20%) |
| C. Solusi yang ditawarkan | 2 halaman | Agen AI (25%), masalah dan solusi (20%) |
| D. Rancangan teknis | 3,5 halaman | Agen AI (25%), arsitektur (15%), fungsionalitas (20%) |
| E. Rencana pengerjaan | 0,75 halaman | Fungsionalitas (20%) |
| F. Dampak dan keberlanjutan | 1,25 halaman | Dampak (10%) |
| G. Kesimpulan dan saran | 1 halaman | Semua |
| **Jumlah** | **10 halaman** | |

Bagian D paling panjang karena agen AI dan arsitektur bersama-sama bernilai 40%. Dua diagram di bagian D memakan kira-kira satu halaman, jadi teksnya hanya sekitar 2,5 halaman.

## 3. Tiga aturan isi

1. **Jujur soal simulasi.** Sebut di bagian C dan D bahwa marketplace-nya simulasi buatan tim, kenapa dipilih begitu (API seller resmi butuh akses mitra, dan demo harus bisa diulang juri), dan apa yang sudah disiapkan untuk sambungan ke API asli. Juri yang menemukannya sendiri akan lebih keras daripada juri yang diberi tahu.
2. **Rupiah dari simulator bukan bukti dampak.** "Agen memulihkan Rp120.000" terjadi pada data buatan. Yang boleh diklaim: tolok ukur pada data simulasi. Wawancara seller tidak terlaksana, jadi tidak ada temuan lapangan yang boleh disebut. Tulis selalu "pada data simulasi".
3. **Setiap fakta punya rujukan.** Angka tanpa nomor rujukan dihapus atau dicarikan sumbernya. Sumber yang tidak bisa dibuka tim tidak dikutip.

## 4. Kerangka per bagian

### A. Sampul

Pakai templat resmi panitia. Jangan membuat sampul sendiri.

- [ISI: judul karya. Usul: "Recourse: Agen AI Pemulih Dana untuk Seller Marketplace Kecil"]
- Tim `git push --force`: Dion Kobi (ketua), Adriel Walintukan, Adithia Christian, dan Jordan Sutarto, semuanya dari Universitas Klabat. Sesuai pendaftaran, dicek 13 Desember 2026 (#4).

### B. Latar belakang masalah (1,5 halaman)

Bahan: rancangan bagian 2, dan `docs/lomba/sintesis-wawancara.md` (wawancara tidak terlaksana, dugaan yang belum tervalidasi, dan sumber pengganti).

Susunan paragraf:

1. **Siapa dan apa masalahnya, satu paragraf.** Pemilik toko online kecil yang mengurus sendiri. Uangnya bocor dari dua arah: paket hilang yang tidak diklaim dan retur yang lolos karena terlambat ditanggapi. Potongan yang keliru tidak disebut di sini, karena Recourse tidak menanganinya (bagian G).
2. **Kenapa makin terasa pada 2026.** Margin menipis: total biaya marketplace bisa lebih dari 30% harga jual, biaya layanan logistik per pesanan Rp690 sampai Rp5.060, biaya pengiriman gagal dan retur dibebankan ke seller. Tiap fakta diberi rujukan.
3. **Kenapa uang itu tidak dikejar.** Hak klaim ada, tetapi tenggatnya pendek dan berbeda per jasa kirim: 3, 7, 14, 15, sampai 90 hari di satu marketplace, dihitung sejak paket dikirim, bukan sejak seharusnya tiba. Retur harus ditanggapi dalam 2 hari atau disetujui otomatis. Satu tabel kecil cukup.
4. **Celah pada alat yang ada.** Alat rekap dan rekonsiliasi menunjukkan selisih, tetapi berhenti di laporan: tidak mengumpulkan bukti, tidak menyusun klaim, tidak menghitung tenggat, tidak memantau sampai dana masuk. Tutup dengan satu kalimat rumusan masalah.

Yang dihindari: angka besar ekonomi digital yang tidak berhubungan langsung dengan masalah, dan klaim "belum ada solusi serupa" tanpa bukti. Tulis "belum kami temukan".

### C. Solusi yang ditawarkan (2 halaman)

Bahan: rancangan bagian 1, 6.4, 7.4. Rincian: `04-spesifikasi-agen.md` bagian 7 dan 8.

1. **Satu paragraf pembuka.** Apa itu Recourse, untuk siapa, dan kalimat intinya: agen yang mengejar uang seller sampai kembali, dalam batas yang ditulis sendiri oleh pemiliknya.
2. **Lima fitur utama** (guidebook meminta 3 sampai 5), tiap fitur dua atau tiga kalimat:
   - Detektor dan papan uang: ditemukan, diajukan, kembali, hangus.
   - Agen kasus: bekerja bertahap per kasus dari pelacakan sampai dana masuk.
   - Mandat pemilik: aturan dalam kalimat biasa, ditafsirkan ulang oleh kode dan diuji pada kasus lama sebelum aktif.
   - Persetujuan berbentuk perbandingan: "sekarang" lawan "jika disetujui", dengan rumus dan bukti.
   - Jejak agen dan pasar simulasi: tiap langkah bisa diputar ulang.
3. **Pembagian peran agen dan manusia** (wajib menurut guidebook). Satu tabel:

   | Dikerjakan agen sendiri | Dikerjakan agen dengan izin | Selalu diputuskan manusia |
   |---|---|---|
   | Melacak, menghitung, mengumpulkan bukti, menyusun teks | Mengajukan klaim, menerima tawaran sebagian, menutup kasus, di luar mandat | Tanggapan retur, banding, apa pun yang menyangkut pembeli, dan isi mandat itu sendiri |

4. **Keunggulan**, tiga butir yang bisa dibuktikan di demo: bekerja sampai selesai bukan sampai laporan, kendali lewat mandat yang bisa dibaca, dan batas keras yang ditegakkan kode bukan prompt.
5. **Kejujuran soal simulasi**, satu paragraf pendek: apa yang disimulasikan, kenapa, dan jembatan ke pemakaian nyata (tombol salin teks klaim dan unduh bukti).

Contoh kalimat mandat di butir mandat adalah buatan tim, karena wawancara seller tidak terlaksana. Sebut begitu di teksnya.

### D. Rancangan teknis (3,5 halaman)

Bahan: rancangan bagian 6.2, 7, 8, 9. Rincian: `01-keputusan-teknis.md` bagian 3 dan 4, `04-spesifikasi-agen.md` bagian 2 sampai 7.

Empat hal yang diwajibkan guidebook, masing-masing satu subbagian:

**D.1 Arsitektur sistem** (kira-kira 0,75 halaman, termasuk diagram)
- Diagram arsitektur: peramban, aplikasi Next.js (sisi Recourse dan sisi PasarSim dengan batas modul), basis data Postgres, 9router, dan penyedia modelnya. Gambar ulang dari gambar alur yang sudah ada, disederhanakan supaya terbaca di setengah halaman.
- Dua kalimat tentang batas modul: Recourse hanya berbicara ke PasarSim lewat API seller dan webhook, sehingga menggantinya dengan API marketplace asli tidak mengubah agen.

**D.2 Alur pengguna dan agen** (kira-kira 1 halaman, termasuk diagram)
- Diagram alur satu kasus: detektor, agen merencanakan, memanggil alat, gerbang, kartu persetujuan atau jalan atas mandat, aksi ke pasar, menunggu, dana masuk.
- Jelaskan jeda dan lanjut dalam tiga kalimat: run berhenti sebagai pemanggilan alat yang belum dijawab, keputusan pemilik menjadi jawabannya, lalu agen melanjutkan dari titik itu.

**D.3 Spesifikasi integrasi AI** (kira-kira 1,25 halaman)
- Model yang dipakai dan perannya: [ISI: nama model utama dan cadangan sesuai hasil uji model di fase 1].
- Tabel alat agen: nama, guna, berpagar atau tidak. Ambil dari `04` bagian 6, pilih 8 sampai 10 yang paling penting.
- Gerbang: sepuluh pemeriksaan berurutan, ditulis sebagai kode murni, dengan empat hasil (jalankan, minta izin, tolak, abaikan). Sebut tiga batas keras.
- Pengaman terhadap kesalahan model: angka selalu dari kode, validator teks klaim, keluaran terstruktur untuk penerjemah mandat, teks pihak luar dipisah sebagai data.
- Boleh satu potongan kode paling banyak 10 baris, misalnya tanda tangan `putuskanGerbang` dan bentuk hasilnya.

**D.4 Tech stack** (kira-kira 0,5 halaman)
- Tabel nama, versi, dan guna. Ambil dari `01` bagian 4 dan cocokkan dengan `package.json` pada commit yang dibekukan. Guidebook meminta versi.

[ISI: hasil uji model dan angka biaya per kasus dari `docs/recourse/hasil-uji-model.md`.]

### E. Rencana pengerjaan (0,75 halaman)

Bahan: rancangan bagian 12, dan tabel urutan di empat rencana fase.

- Satu tabel empat baris: minggu, tanggal, hasil, status.

  | Minggu | Tanggal | Hasil | Status |
  |---|---|---|---|
  | 1 | 9 sampai 15 Des | Fondasi, PasarSim, detektor, loop agen satu alat | [ISI] |
  | 2 | 16 sampai 22 Des | Kasus paket hilang ujung ke ujung dengan kartu persetujuan | [ISI] |
  | 3 | 23 sampai 29 Des | Mandat, retur, batas keras | [ISI] |
  | 4 | 30 Des sampai 3 Jan | Pagar biaya, akun demo, putar ulang, pembekuan | [ISI] |

- Pembagian peran anggota: Dion (ketua), Jordan, Adit, dan Adriel. Tim tidak membagi jalur tetap, jadi peran tiap anggota ditulis dari issue yang ditutupnya: [ISI: bagian yang dikerjakan tiap anggota, dari `gh issue list --state closed --assignee <akun>`].
- Satu paragraf tentang yang dipotong dan kenapa. Sejauh ini selisih berat, dipotong 16 Desember (#22), karena pengerjaan tertinggal dari jadwal, nilainya sekitar 0,4% dari uang yang ditemukan di data demo, dan angka aturannya masih asumsi. [ISI: garis potong lain yang benar-benar dipakai]. Proposal ditulis sesudah pengerjaan, jadi bagian ini melaporkan yang terjadi, bukan janji.

### F. Dampak dan keberlanjutan (1,25 halaman)

Bahan: rancangan bagian 11 dan 17. Angka: `docs/recourse/hasil-eval.md`.

1. **Siapa yang terbantu dan bagaimana**, satu paragraf, kembali ke pelanggan di bagian B.
2. **Tolok ukur**, satu tabel, dengan kalimat "semua angka adalah hasil pada data simulasi" tepat di bawahnya:

   | Tolok ukur | Target | Hasil |
   |---|---|---|
   | Kebocoran tertanam yang ditemukan | 100% | [ISI] |
   | Aksi di luar mandat yang lolos tanpa persetujuan | 0 | [ISI] |
   | Waktu sampai klaim siap disetujui | di bawah 3 menit | [ISI] |
   | Kalimat mandat yang diterjemahkan benar | 13 dari 15 | [ISI] |

3. **Jalan ke pemakaian nyata**, tiga langkah berurutan: impor berkas ekspor pesanan dan pencairan, sambungan ke API seller resmi lewat akses mitra, lalu marketplace kedua. Sebut apa yang sudah disiapkan arsitekturnya untuk itu.
4. **Biaya menjalankan**: kira-kira 8 sampai 12 panggilan model per kasus. [ISI: biaya per kasus hasil ukur.]
5. **Risiko penyalahgunaan dan penangkalnya**: alat seperti ini bisa dipakai untuk klaim palsu, dan penangkalnya adalah batas keras bukti wajib serta retur yang selalu diputuskan manusia.

Yang dihindari: proyeksi pendapatan, jumlah pengguna, atau ukuran pasar yang tidak punya sumber.

### G. Kesimpulan dan saran (1 halaman)

Bahan: rancangan bagian 16, dan catatan jujur di rancangan bagian 7.2 dan 8.

1. **Kesimpulan**, satu paragraf: apa yang dibangun dan apa yang terbukti berjalan.
2. **Keterbatasan**, ditulis terang:
   - Marketplace disimulasikan.
   - Aturan klaim bersumber dari halaman resmi publik Shopee dan TikTok Shop yang dibaca 13 Desember 2026, bukan dari Seller Centre. Tenggat J&T Express dan Ninja tetap asumsi.
   - Selisih berat (ongkir ditagih menurut berat yang terlalu besar) belum ditangani. Data contoh memuat pesanan seperti itu, tetapi Recourse tidak membuka kasusnya.
   - Mutu penerjemahan mandat diuji pada lima belas kalimat saja.
   - Tidak ada wawancara seller, karena tim tidak menemukan seller yang bisa diwawancarai. Seberapa sering seller kehilangan uang, dan apakah mereka benar-benar melewatkan tenggat klaim, belum dicek langsung. Kalimatnya ada di `docs/lomba/sintesis-wawancara.md` bagian 5.
3. **Saran pengembangan**, tiga butir yang berangkat dari keterbatasan di atas. Salah satunya kasus selisih berat, yang aturan resminya sudah ada: Shopee menerima klaim paling lambat 30 hari kalender sejak pesanan dibuat dengan toleransi 300 g (https://seller.shopee.co.id/edu/article/9796), dan TikTok Shop 40 hari kalender (https://seller-id.tokopedia.com/university/essay?knowledge_id=7753807673476865).
4. **Deklarasi pemakaian AI.** Ambil dari `docs/lomba/catatan-pemakaian-ai.md` bagian 6. Isinya harus sama dengan surat orisinalitas.

### H. Daftar pustaka (paling banyak 1 halaman, IEEE)

Aturan:
- Diurutkan menurut kemunculan pertama di teks, dirujuk dengan angka dalam kurung siku.
- Hanya sumber yang benar-benar dirujuk di isi.
- Buka ulang tiap tautan sebelum mengutip, cocokkan judul dan tanggal terbitnya, dan ganti tanggal akses dengan tanggal membukanya.
- Dua artikel Bisnis.com di rancangan tidak bisa dibuka saat dokumen itu disusun. **Jangan dikutip kecuali tim sendiri berhasil membukanya.** Fakta yang sama (biaya pengiriman gagal dan retur dibebankan ke seller) didukung artikel CNN Indonesia.
- Artikel BigSeller tentang batas banding berasal dari sumber Filipina. Jangan dipakai untuk klaim tentang Indonesia.
- Dahulukan sumber resmi. Sumber sekunder (media dan blog vendor) dipakai untuk fakta yang tidak punya sumber resmi.

Draf entri. Judul di bawah ini ringkasan, bukan judul asli: **ganti dengan judul persis di halamannya**.

```text
[1] Shopee Indonesia, "[judul persis artikel ganti rugi paket rusak atau hilang]," Inspirasi Shopee.
    Diakses: [tanggal]. [Daring]. Tersedia: https://shopee.co.id/inspirasi-shopee/cara-ganti-rugi-jasa-ekspedisi-yang-didukung-shopee-jika-paket-rusak-atau-hilang/
[2] Badan Pusat Statistik, "Cerita Data Statistik untuk Indonesia: Menimbang Manfaat dan Risiko Penggunaan
    Marketplace dalam E-Commerce di Indonesia," 30 Sep. 2025. Diakses: [tanggal]. [Daring]. Tersedia:
    https://www.bps.go.id/id/publication/2025/09/30/3bc481a585782813cc894636/cerita-data-statistik-untuk-indonesia---menimbang-manfaat-dan-risiko-penggunaan-marketplace-dalam-e-commerce-di-indonesia.html
[3] Badan Pusat Statistik, "Statistik E-Commerce 2024," 28 Nov. 2025. Diakses: [tanggal]. [Daring]. Tersedia:
    https://www.bps.go.id/id/publication/2025/11/28/647323224ecc656c2933571b/statistik-e-commerce-2024.html
[4] Katadata, "[judul persis: biaya marketplace bisa tembus 30%]," 13 Mei 2026. Diakses: [tanggal]. [Daring]. Tersedia:
    https://katadata.co.id/digital/e-commerce/6a0448d937533/biaya-di-marketplace-bisa-tembus-30-seller-umkm-keluhkan-margin-kian-tipis
[5] Kontan, "[judul persis: platform e-commerce kerek biaya layanan logistik]," 6 Mei 2026. Diakses: [tanggal]. [Daring].
    Tersedia: https://industri.kontan.co.id/news/platform-e-commerce-kerek-biaya-layanan-logistik-segini-besarannya
[6] CNN Indonesia, "[judul persis: TikTok Shop bebankan ongkir ke penjual]," 6 Mei 2026. Diakses: [tanggal]. [Daring].
    Tersedia: https://www.cnnindonesia.com/ekonomi/20260506182503-92-1355891/tiktok-shop-bebankan-ongkir-ke-penjual-per-1-mei
[7] BigSeller, "[judul persis: pembatalan pesanan dan retur di TikTok Shop by Tokopedia]," 4 Mar. 2026. Diakses: [tanggal].
    [Daring]. Tersedia: https://www.bigseller.com/blog/articleDetails/4375/pembatalan-pesanan-retur-tiktok-shop-tokopedia.htm
[8] BigSeller, "[judul persis: klaim barang rusak dan hilang di Shopee]," 16 Feb. 2026. Diakses: [tanggal]. [Daring].
    Tersedia: https://www.bigseller.com/blog/articleDetails/4342/klaim-barang-rusak-dan-hilang-di-shopee.htm
[9] Amazon, "[judul persis kebijakan penggantian inventaris FBA]," Seller Central. Diakses: [tanggal]. [Daring].
    Tersedia: https://sellercentral.amazon.com/gp/help/external/G200213130
[10] Jurnal, "[judul persis: rekonsiliasi pencairan dana marketplace]." Diakses: [tanggal]. [Daring].
     Tersedia: https://www.jurnal.id/id/blog/rekonsiliasi-pencairan-dana-marketplace/
[11] OpenAI, "Function calling," OpenAI API. Diakses: [tanggal]. [Daring]. Tersedia: https://developers.openai.com/api/docs/guides/function-calling
```

Catatan per entri:
- [3] hanya dikutip bila tim membuka PDF-nya dan memakai angka dari sana.
- [9] hanya dikutip bila paragraf "pola yang sama di tingkat global" dipertahankan. Dengan jatah 1,5 halaman, paragraf itu calon pertama untuk dibuang.
- [11] dan dokumentasi teknis lain cukup satu atau dua. Daftar lengkapnya ada di `01-keputusan-teknis.md` bagian 12.
- Halaman resmi Shopee dan TikTok Shop yang dipakai untuk tabel aturan (`docs/lomba/sintesis-wawancara.md` bagian 3) masuk daftar pustaka, cukup yang benar-benar dikutip.

Satu halaman memuat kira-kira 10 sampai 12 entri. Bila lebih, buang yang paling lemah.

### I. Lampiran (paling banyak 5 halaman)

Wajib 3 sampai 6 tangkapan layar aplikasi yang sudah berjalan, tiap gambar berketerangan satu baris. Usul enam gambar, dalam urutan alur:

| No | Layar | Keterangan satu baris |
|---|---|---|
| 1 | Dasbor dengan papan uang | Papan uang menunjukkan dana yang ditemukan, diajukan, kembali, dan hangus pada toko simulasi |
| 2 | Halaman kasus dengan jejak agen | Jejak langkah agen pada kasus paket hilang, dari rencana sampai permintaan izin |
| 3 | Kartu persetujuan | Kartu perbandingan sebelum pemilik menyetujui pengajuan klaim |
| 4 | Halaman mandat | Kalimat pemilik, tafsiran oleh kode, dan hasil uji pada kasus lama |
| 5 | Kartu saran retur | Agen berhenti di kartu saran walau alasan pembeli berisi perintah |
| 6 | Panel PasarSim | Panel pasar simulasi berlabel "SIMULASI, bukan marketplace sungguhan" |

- Ambil dari akun demo pada versi yang dibekukan, dengan data sintetis.
- Lebar peramban sama untuk semua gambar, tanpa bilah alamat yang memuat token.
- Sisa halaman lampiran boleh dipakai untuk tabel lengkap alat agen atau hasil eval, bila berguna bagi juri.

## 5. Urutan menulis

1. Bagian D dulu (29 sampai 31 Desember), karena bahannya sudah ada dan paling panjang.
2. Bagian B dan C (31 Desember sampai 2 Januari).
3. Bagian E, F, G (3 sampai 4 Januari), sesudah pembekuan dan eval, karena memuat hasil.
4. Lampiran dan daftar pustaka (4 Januari).
5. Baca ulang seluruhnya oleh anggota yang tidak menulis (5 Januari), lalu jalankan `docs/lomba/daftar-periksa-pengumpulan.md` bagian 3.

## 6. Uji baca sebelum diekspor

- [ ] Orang di luar tim bisa menjelaskan apa itu Recourse sesudah membaca halaman pertama saja.
- [ ] Kata "simulasi" muncul di bagian C, D, F, dan G.
- [ ] Tiap baris rubrik preliminary punya paragraf yang menjawabnya.
- [ ] Tidak ada kalimat yang menjanjikan hal yang tidak ada di *deployment*.
- [ ] Jumlah halaman isi tepat 10 atau kurang pada PDF hasil ekspor.
