# Rancangan Ide A: Agen Pemulih Dana Seller

- Nama produk: **Recourse** (ditetapkan tim 13 Desember 2026, sebelumnya bernama kerja "Pulih")
- Lomba: Tech League 2026, cabang Software Development (GDG on Campus IPB)
- Disusun: 9 Desember 2026, dengan bantuan AI (wajib dideklarasikan, lihat bagian 13)
- Status: **ide terpilih tim** (11 Desember 2026). Belum ada kode yang ditulis. Sudah diperiksa satu kali oleh pembaca independen, dan empat celah yang ditemukannya sudah ditutup di dokumen ini.

Keterangan tanda di dokumen ini:
- **[resmi]** = dari halaman milik platform atau lembaganya sendiri.
- **[sekunder]** = dari blog atau berita pihak ketiga, belum dicek ke sumber resmi.
- **[asumsi]** = keputusan atau perkiraan saya, belum dikonfirmasi tim.

Tidak ada layanan luar yang bisa saya uji langsung untuk ide ini. Semua angka aturan klaim di bawah berasal dari bacaan, bukan dari percobaan.

## 1. Ringkasan

Recourse adalah aplikasi web untuk seller marketplace kecil yang uangnya bocor diam-diam: paket hilang yang tidak diganti, retur yang merugikan, dan potongan yang keliru. Sebuah detektor menemukan kebocoran itu dari data pesanan dan pencairan. Lalu agen AI mengerjakan tiap kasus sampai selesai: memeriksa pelacakan, menghitung tenggat dan nilai klaim, mengumpulkan bukti, menyusun klaim, mengajukannya, dan memantau sampai dananya benar-benar masuk.

Pemilik toko mengendalikan agen lewat **mandat**: aturan yang ditulis dengan bahasa sehari-hari, misalnya "klaim paket hilang di bawah Rp150.000 langsung ajukan saja". Di dalam mandat agen bekerja sendiri. Di luar mandat ia meminta izin. Apa pun yang menyangkut pembeli selalu diputuskan manusia.

Kalimat inti untuk juri: **agen yang mengejar uang seller sampai kembali, dalam batas yang ditulis sendiri oleh pemiliknya.**

## 2. Masalah, pengguna, dan bukti

**Satu pelanggan utama.** Pemilik toko online kecil di Shopee atau TikTok Shop by Tokopedia yang mengurus semuanya sendiri, dengan ratusan sampai beberapa ribu pesanan per bulan dan tanpa staf keuangan.

**Masalahnya ada tiga lapis.**

*Lapis 1: margin makin tipis pada 2026, jadi setiap rupiah yang bocor makin terasa.*

| Fakta | Sumber |
|---|---|
| Total biaya marketplace bisa lebih dari 30% harga jual, menurut seorang seller aksesori | Katadata, 13 Mei 2026 [sekunder] |
| Sejak Mei 2026 ada biaya layanan logistik per pesanan menurut berat. Contoh TikTok Shop: Rp690 sampai Rp5.060 per pesanan | Kontan, 6 Mei 2026 [sekunder] |
| Pembeli COD yang menolak paket bisa membuat seller menanggung sekitar Rp5.000 per arah | Katadata, 13 Mei 2026 [sekunder] |
| Sejak 1 Juni 2026 TikTok Shop membebankan biaya pengiriman gagal dan retur ke seller | Bisnis.com, 31 Mei 2026 [sekunder, artikelnya tidak bisa saya buka, hanya ringkasan pencarian] |
| BPS menyebut risiko ketimpangan kuasa di marketplace: "akses data terbatas, manipulasi algoritma, persaingan tak seimbang, dan delisting sepihak" | BPS, Cerita Data Statistik, 30 September 2025 [resmi] |

*Lapis 2: hak klaim ada, tetapi tenggatnya pendek dan berbeda-beda.* Menurut Pusat Edukasi Penjual Shopee [resmi, diperbarui 27 November 2026, dibaca 13 Desember 2026]:

| Jasa kirim | Tenggat klaim paket hilang |
|---|---|
| Bluebird, GrabExpress Instant dan Sameday | 3 hari |
| GoSend, SPX Instant | 7 hari |
| SiCepat, Anteraja | 14 hari |
| SPX Hemat, Sameday, dan Standard, J&T Cargo, Indopaket, ID Express, Sentral Cargo | 15 hari |
| JNE Reguler dan YES | 30 hari |
| Pos Reguler | 90 hari tanpa asuransi, 45 hari dengan asuransi |

Tenggat itu dihitung sejak pesanan berstatus 'Dikirim' (GoSend dan GrabExpress sejak paket diambil kurir), bukan sejak paket seharusnya tiba. Ganti rugi tanpa asuransi: yang lebih rendah antara 10 kali ongkir dan harga barang, paling banyak Rp1.000.000, dengan beberapa pengecualian per jasa kirim. Dengan Asuransi Pengiriman Shopee: 100% harga jual, paling banyak Rp100.000.000.

Untuk retur di TikTok Shop by Tokopedia [resmi, Seller Center, 10 Desember 2026]: seller punya 2 hari kalender untuk menanggapi permintaan retur. Kalau tidak ditanggapi, pengembalian dana disetujui otomatis.

Itu enam tenggat berbeda dengan dua titik awal hitungan, baru untuk satu marketplace. Tidak ada pemilik toko yang hafal semuanya sambil mengemas pesanan. Inilah pekerjaan yang cocok untuk agen: banyak langkah, banyak aturan, dan ada batas waktu.

*Lapis 3: alat yang ada berhenti di laporan.* BigSeller dan Jurnal menunjukkan selisih pencairan, tetapi tidak mengumpulkan bukti, tidak menyusun klaim, tidak menghitung tenggat, dan tidak memantau sampai dana masuk.

**Pola yang sama di tingkat global.** Amazon mempersingkat batas klaim seller menjadi 60 hari [resmi, tanggal berlakunya berbeda antar wilayah, antara akhir 2024 dan awal 2025]. Setahu saya di sana sudah ada layanan khusus pemulihan dana untuk seller, tetapi pencarian saya hari ini tidak mengonfirmasinya. Untuk marketplace Indonesia, belum saya temukan padanannya.

**Yang belum ada**
- **Bukti lapangan.** Tidak ada wawancara. Targetnya 3 sampai 5 seller pada minggu pertama, tetapi sampai 15 Desember 2026 tim tidak menemukan seller yang bisa diwawancarai. Ketua tim memutuskan menggantinya dengan catatan keterbatasan (`lomba/sintesis-wawancara.md`).
- **Angka besarnya masalah.** Persentase paket hilang, retur, dan COD gagal tidak saya temukan. Jumlah usaha e-commerce ada di publikasi BPS "Statistik E-Commerce 2024", tetapi angkanya ada di dalam PDF yang belum dibuka.
- **Aturan klaim terbaru.** Halaman Seller Centre hanya bisa dibuka dengan akun seller. Tidak ada seller yang bisa diwawancarai, dan akun seller milik satu anggota tim (toko tanpa pesanan) belum dipakai untuk mengecek. Sebagai gantinya, angka diambil dari halaman resmi publik Shopee dan TikTok Shop yang dibaca 13 Desember 2026 (issue #5, PR #58).

## 3. Tujuan, bukan tujuan, dan anti-tujuan

**Tujuan**
1. Pemilik toko melihat satu angka yang jelas: berapa rupiah ditemukan, diajukan, kembali, dan hangus.
2. Tidak ada hak klaim yang hangus hanya karena terlewat tenggat.
3. Agen bekerja sendiri hanya di dalam mandat tertulis, dan itu ditegakkan oleh kode, bukan oleh prompt.
4. Demo sepenuhnya di bawah kendali tim, tidak bergantung pada layanan pihak lain selain LLM.

**Bukan tujuan** (sengaja tidak dikerjakan)
- Sambungan ke API asli Shopee atau TikTok Shop. Aksesnya butuh pendaftaran dan verifikasi sebagai mitra, tidak realistis dalam 28 hari.
- Dana seller yang ditahan platform karena dugaan pelanggaran. Itu sengketa hukum, bukan klaim rutin.
- Pembukuan, pajak, dan laporan laba rugi.
- Banyak toko dan banyak marketplace sekaligus. Satu toko di satu pasar simulasi.
- Membalas obrolan pembeli.
- Banding atas retur, dan kasus barang retur yang tidak kembali atau kembali dalam keadaan berbeda. Kasus retur berhenti di tanggapan pemilik.

**Anti-tujuan** (kalau ini terjadi, produknya gagal walau teknisnya jalan)
- Agen mengajukan klaim yang tidak didukung data, atau mengarang bukti. Klaim dengan bukti kurang tidak pernah boleh diajukan otomatis.
- Aplikasi meminta kata sandi marketplace atau mengambil data dengan cara *scraping*. Keduanya melanggar ketentuan platform dan membahayakan akun seller.
- Agen terlihat seperti chatbot. Antarmuka utamanya adalah angka uang, antrian kasus, dan kartu keputusan.
- LLM menghitung uang atau tenggat. Keduanya dikerjakan kode.
- Simulasi disamarkan seolah-olah marketplace asli. Pasar simulasi punya nama dan tampilan sendiri, dan disebut simulasi di proposal, video, dan aplikasi.

## 4. Batasan

- **Waktu:** tenggat 6 Januari 2027 pukul 23.59 WIB, tersisa 28 hari. Setelah itu kode dibekukan.
- **Masa aktif:** aplikasi wajib hidup sampai 19 Januari 2027, termasuk selama voting publik 11 s.d. 19 Januari.
- **Syarat produk:** tool calling, task decomposition, human-in-the-loop, bukan chatbot, ada UI dan backend.
- **Syarat tanya jawab final:** semua anggota wajib bisa menjelaskan kode, arsitektur, dan logika agen.
- **Video:** satu take tanpa potongan, 90 detik s.d. 3 menit, memperlihatkan pemanggilan alat dan titik kendali manusia.
- **Data:** hanya data sintetis atau data publik terbuka. Ini sejalan dengan pemakaian pasar simulasi.
- **Repo publik:** kunci API tidak boleh masuk repo.
- **Tim:** jumlah orang, keahlian, dan jam kerja per minggu belum saya ketahui [asumsi: 2 s.d. 4 orang, bisa JavaScript].
- **Rujukan aturan:** guidebook `software-development.pdf` di folder kerja. Bila dokumen ini berbeda dengan guidebook, guidebook yang berlaku.

## 5. Pendekatan yang dipertimbangkan

**Pertanyaan pertama: di mana LLM dipakai?**

**A. Detektor berupa kode, agen mengerjakan tiap kasus (pilihan saya).**
Kode membandingkan pesanan dengan pencairan dan menemukan kebocoran. Untuk setiap kebocoran, agen menyusun rencana dan mengerjakannya dengan alat.
- Untung: deteksi pasti benar, murah untuk ribuan pesanan, dan bisa diuji. LLM dipakai di tempat yang memang butuh penilaian: membaca alasan retur, memeriksa foto, memilih langkah, menulis klaim, menanggapi penolakan.
- Rugi: ada dua bagian yang harus dibangun, detektor dan agen.

**B. Agen penuh: LLM juga yang membaca semua pesanan dan mencari kebocoran.**
- Untung: terlihat lebih "pintar".
- Rugi: mahal dan lambat untuk ribuan baris, hasilnya bisa berbeda tiap dijalankan, dan sulit dibuktikan benar saat tanya jawab.

**C. Mesin aturan saja, LLM hanya menulis teks klaim.**
- Untung: paling stabil.
- Rugi: lemah di otonomi dan pemecahan tugas, padahal kriteria agen berbobot 25%. Mudah dianggap otomasi biasa.

**Pertanyaan kedua: dari mana datanya?**
- **Pasar simulasi buatan sendiri (pilihan saya).** Layanan tiruan dengan API pesanan, pencairan, pelacakan, retur, dan klaim, ditambah panel tombol kejadian.
- **API asli marketplace.** Dicoret: butuh akses mitra.
- ***Scraping* Seller Centre.** Dicoret: melanggar ketentuan platform dan butuh kata sandi seller.

**Pertanyaan ketiga: kerangka kerja agen.**
- **Loop buatan sendiri yang tersimpan di PostgreSQL (pilihan saya).** Satu aplikasi TypeScript, function calling Gemini, setiap langkah disimpan ke basis data. Untung: satu repo dan satu deploy, persetujuan yang tertunda tetap aman walau server restart, dan setiap baris bisa dijelaskan saat tanya jawab. Rugi: loop, percobaan ulang, dan jejak harus ditulis sendiri.
- **Google ADK (Python) dengan FastAPI.** Untung: buatan Google, konfirmasi alat cukup satu baris. Rugi: menurut dokumentasinya, konfirmasi alat tidak didukung bersama penyimpanan sesi berbasis basis data, jadi persetujuan yang tertunda bisa hilang saat restart. Dua layanan harus di-deploy, dan versi TypeScript-nya masih eksperimental.
- **LangGraph dengan interrupt dan checkpointer PostgreSQL.** Untung: human-in-the-loop yang tahan restart sudah matang. Rugi: konsepnya banyak, dan waktu belajar memakan waktu membangun.
- **Dicoret:** platform no-code seperti n8n, karena guidebook melarangnya untuk arsitektur inti.

Alasannya mengikuti rubrik final: demo langsung 30% dan stabilitas 20% menuntut sistem yang tahan gangguan, tanya jawab 25% menuntut tim paham setiap bagian. Untuk Recourse alasan ini lebih kuat lagi, karena sebuah kasus bisa menunggu jawaban ekspedisi berhari-hari.

**Keputusan: A, dengan pasar simulasi dan loop buatan sendiri.** Tim menyerahkan soal "cara membangun" kepada saya, jadi saya lanjut dengan pilihan ini.

## 6. Rancangan produk

### 6.1 Tiga jenis kasus

| Jenis | Pemicu | Tenggat | Lawan | Bisa dimandatkan? |
|---|---|---|---|---|
| Paket hilang | Pelacakan berhenti beberapa hari, atau berstatus hilang, dan belum ada ganti rugi | Menurut jasa kirim, 3 s.d. 90 hari | Jasa kirim | Ya |
| Retur dari pembeli | Pembeli mengajukan retur atau pengembalian dana | 48 jam untuk menanggapi | Pembeli | **Tidak, selalu manusia** |
| Selisih berat | Biaya dipotong menurut berat yang jauh di atas berat produk | Aturan aslinya belum diketahui. Di simulasi: 7 hari sejak pencairan [asumsi] | Jasa kirim atau platform | Ya |

Paket hilang dan retur bersifat tetap: yang pertama adalah tulang punggung produk, yang kedua memperlihatkan batas keras. Jenis ketiga adalah satu-satunya yang boleh diganti, paling lambat 16 Desember 2026 (#22). Tidak ada mesin kasus yang serba umum: tiap jenis punya satu fungsi detektor dan baris aturannya sendiri.

### 6.2 Alur sebuah kasus

1. **Kejadian.** Pasar simulasi mengirim pemberitahuan (webhook), atau pemilik menekan "periksa sekarang".
2. **Deteksi.** Kode membandingkan pesanan, pelacakan, dan pencairan, lalu membuka kasus baru beserta nilai rupiah dan tenggatnya.
3. **Mandat.** Kode mengecek mandat. Kasus bisa langsung diabaikan (misalnya terlalu kecil), dikerjakan sendiri oleh agen, atau wajib izin.
4. **Agen bekerja.** Agen menulis rencana, lalu: mengambil detail pesanan, melacak resi, mengambil aturan klaim, menghitung nilai klaim, mengumpulkan bukti, dan meminta bukti yang kurang kepada pemilik.
5. **Gerbang.** Bila di luar mandat, agen menampilkan kartu persetujuan. Bila di dalam mandat, agen mengajukan sendiri dan memberi tahu pemilik.
6. **Menunggu pihak luar.** Kasus berhenti sampai pasar simulasi memberi keputusan.
7. **Tindak lanjut.** Bila disetujui, agen mengecek apakah dananya benar-benar masuk di pencairan. Bila disetujui sebagian, agen meminta keputusan pemilik. Bila ditolak, agen membaca alasannya lalu mengusulkan banding atau menutup kasus.

Untuk retur dari pembeli, alurnya lebih pendek. Agen membaca alasan dan foto pembeli, mengecek riwayat pesanan, lalu memberi saran (terima atau tolak) beserta alasannya. Keputusannya selalu di tangan pemilik. Kasus selesai begitu pemilik menanggapi. Permintaan retur hanya punya tiga akhir: diterima, ditolak, atau diterima otomatis karena lewat 48 jam.

### 6.3 Layar utama

```
+-- Recourse : Toko Rotan Jaya (akun demo) --------------------------------+
| UANG ANDA BULAN INI                                                   |
|  Ditemukan      Diajukan       Kembali        Hangus (lewat tenggat)  |
|  Rp1.240.000    Rp860.000      Rp410.000      Rp95.000                |
+-----------------------------------------------------------------------+
| PERLU KEPUTUSAN ANDA (2)                                              |
|  [!] Retur dari pembeli, pesanan A1042       sisa 31 jam    [Buka]    |
|  [ ] Klaim paket hilang, pesanan A1017       sisa 2 hari    [Buka]    |
+-----------------------------------------------------------------------+
| DIKERJAKAN AGEN SENDIRI (berdasarkan mandat Anda)                     |
|  10.12  Klaim Rp96.000 diajukan, mandat no. 1          [Batalkan]     |
+-----------------------------------------------------------------------+
| ANTRIAN KASUS             nilai        tenggat    status              |
|  A1017  paket hilang      Rp120.000    2 hari     menunggu Anda       |
|  A1009  selisih berat     Rp4.070      5 hari     agen bekerja        |
|  A0988  paket hilang      Rp185.000    -          menunggu ekspedisi  |
+-----------------------------------------------------------------------+
```

Kartu persetujuan berbentuk perbandingan:

```
+-- Klaim paket hilang, pesanan A1017 ----------------- sisa 2 hari ----+
| SEKARANG                       | JIKA DISETUJUI                       |
| Barang Rp185.000 tidak sampai  | Klaim Rp120.000 diajukan ke J&T      |
| Dana ke Anda: Rp0              | lewat PasarSim                       |
|                                | Rumus: 10 x ongkir Rp12.000, lebih   |
|                                | rendah daripada harga barang         |
+--------------------------------+--------------------------------------+
| Bukti: [v] resi  [v] detail pesanan  [v] foto paket  [ ] video kemas  |
| Teks klaim (bisa diubah): "Paket dengan resi ..."                     |
| Kenapa agen yakin: pelacakan berhenti 4 hari di gudang Bekasi [jejak] |
| [Setujui] [Ubah lalu setujui] [Tolak] [Tanya agen]                    |
+-----------------------------------------------------------------------+
```

Semua angka di kedua sketsa adalah ilustrasi.

Arti empat angka uang: **ditemukan** adalah nilai klaim semua kasus paket hilang dan selisih berat yang dibuka, **diajukan** adalah yang klaimnya sudah dikirim, **kembali** adalah yang ganti ruginya sudah muncul di pencairan, dan **hangus** adalah yang tenggatnya lewat sebelum diajukan. Retur tidak dihitung dalam rupiah. Retur ditampilkan sebagai jumlah: berapa yang ditanggapi sebelum 48 jam dan berapa yang lolos otomatis.

Layar lain: halaman mandat, jejak tiap kasus, pustaka bukti (foto dan video kemas milik seller), dan panel pasar simulasi.

### 6.4 Lima fitur utama

| No | Fitur | Isi |
|---|---|---|
| 1 | Detektor kebocoran dan papan uang | Menemukan kasus dari data pesanan dan pencairan. Empat angka: ditemukan, diajukan, kembali, hangus |
| 2 | Agen kasus | Mengerjakan tiap kasus dari bukti sampai dana masuk, dengan hitung mundur tenggat |
| 3 | Mandat pemilik | Aturan berbahasa sehari-hari, diuji pada kasus lama sebelum aktif, ditegakkan kode |
| 4 | Persetujuan berbentuk perbandingan | Sebelum dan sesudah, dampak rupiah, bukti. Koreksi pemilik bisa dijadikan mandat baru |
| 5 | Jejak agen dan pasar simulasi | Linimasa tiap kasus yang bisa diputar ulang, dan tombol kejadian untuk menguji agen |

Tambahan bila waktu cukup: impor berkas ekspor asli dari Seller Centre.

**Jembatan ke dunia nyata hari ini.** Setiap klaim yang sudah disetujui punya tombol "salin teks klaim" dan "unduh bukti". Seller sungguhan bisa menempelkannya ke formulir klaim marketplace mereka secara manual. Ini murah karena teks dan buktinya memang sudah disusun agen.

## 7. Rancangan agen

### 7.1 Detektor (kode, bukan LLM)

Detektor berjalan saat ada kejadian dari pasar simulasi dan saat tombol "periksa sekarang" ditekan. Aturannya:

- **Paket hilang:** tidak ada baris ganti rugi di pencairan, dan salah satu dari dua hal ini terjadi: jasa kirim menandai paket hilang, atau pelacakan tidak bergerak selama `ambang_macet_hari` setelah tanggal estimasi tiba. Ambang itu ditetapkan per jasa kirim di tabel aturan dan wajib lebih kecil daripada tenggat klaimnya, supaya kasus tidak pernah lahir dalam keadaan sudah hangus.
- **Retur dari pembeli:** ada permintaan retur baru yang belum ditanggapi.
- **Selisih berat:** berat yang ditagihkan melebihi berat produk terdaftar di atas batas toleransi. Kasus sejenis dari kurir yang sama dalam satu minggu digabung menjadi satu kasus, karena nilainya kecil per pesanan.

Untuk setiap kasus, kode menghitung nilai rupiah dan tenggat dari tabel aturan klaim. Kasus yang tenggatnya lewat masuk ke angka "hangus".

### 7.2 Loop agen bertahap

Tiap kasus punya satu *run* yang disimpan di basis data. Satu pemanggilan memajukan run satu langkah:

1. Muat run. Bila statusnya bukan `berjalan`, berhenti.
2. Panggil LLM dengan riwayat kasus dan daftar alat yang diizinkan untuk jenis kasus ini.
3. Bila LLM meminta alat biasa, jalankan dan simpan hasilnya sebagai langkah.
4. Bila LLM meminta alat berpagar, pelaksana mengecek batas keras lalu mandat. Hasilnya: jalankan, minta persetujuan, atau tolak.
5. Bila LLM selesai, tandai `selesai`.

Status run: `berjalan`, `menunggu_manusia`, `menunggu_pihak_luar`, `selesai`, `gagal`.

Fungsi pemaju langkah dipanggil dari dua tempat dengan kode yang sama: peramban pemilik selama dasbor terbuka, dan webhook dari pasar simulasi. Tiap pemanggilan punya anggaran waktu dan berhenti sebelum batas waktu hosting. Dengan begitu agen tetap bisa bekerja di dalam mandat saat pemilik tidak membuka aplikasi, karena kejadian dari pasar simulasi ikut memajukannya.

Hal yang wajib ada:
- **Kunci run.** Dua pemanggil tidak boleh memajukan run yang sama bersamaan.
- **Batas langkah.** Run berhenti dengan pesan jelas setelah 25 langkah.
- **Prasyarat di kode.** `ajukan_klaim` ditolak bila bukti wajib belum lengkap atau tenggat sudah lewat.
- **Angka dari kode.** Nilai klaim dan tenggat yang dipakai saat mengajukan adalah hasil `hitung_nilai_klaim` dan `hitung_tenggat`, bukan angka yang ditulis LLM.

Catatan jujur: tidak ada pemeriksaan terjadwal. Di simulasi waktu hanya maju lewat tombol (lihat bagian 8), jadi tugas harian tidak punya pekerjaan. Untuk marketplace sungguhan, pemeriksaan terjadwal perlu ditambahkan, dan itu masuk rencana pasca lomba.

### 7.3 Alat

| Alat | Sumber | Jenis |
|---|---|---|
| `buat_rencana`, `perbarui_rencana` | internal | biasa |
| `ambil_detail_pesanan`, `ambil_pencairan` | API pasar simulasi | biasa |
| `lacak_resi` | API pasar simulasi | biasa |
| `ambil_retur` | API pasar simulasi | biasa |
| `ambil_aturan_klaim(jasa_kirim, jenis)` | tabel aturan internal, tiap baris punya sumber dan tanggal | biasa |
| `hitung_tenggat`, `hitung_nilai_klaim` | kode sendiri, deterministik | biasa |
| `cari_bukti(pesanan)` | pustaka bukti milik seller | biasa |
| `periksa_foto(berkas, pertanyaan)` | Gemini, masukan gambar | biasa |
| `minta_bukti(daftar, alasan)` | internal | menjeda run |
| `susun_klaim` | internal | biasa |
| `cek_status_klaim` | API pasar simulasi | biasa |
| `ajukan_klaim` | API pasar simulasi | **berpagar** |
| `terima_kompensasi_sebagian` | API pasar simulasi | **berpagar** |
| `tutup_kasus_tanpa_hasil` | internal | **berpagar** |
| `ajukan_banding` (hanya untuk klaim yang ditolak) | API pasar simulasi | **berpagar** |
| `tanggapi_retur` | API pasar simulasi | **berpagar, selalu manusia** |

Nama alat hanya ilustrasi. `periksa_foto` dipakai di tiga tempat: menilai foto dari pembeli pada kasus retur, memeriksa foto paket milik seller, dan membaca angka di foto timbangan pada kasus selisih berat. Karena kasus retur tidak boleh dipotong, masukan gambar adalah syarat wajib saat memilih model di minggu pertama. Hasil bacaannya selalu ditampilkan ke pemilik di kartu persetujuan, karena model bisa salah baca.

### 7.4 Batas keras, mandat, dan gerbang

Pelaksana alat mengecek dalam urutan ini:

**Langkah 1, batas keras.** Tidak bisa diubah oleh mandat apa pun.
1. Aksi yang menyangkut pembeli (`tanggapi_retur`) selalu butuh keputusan manusia.
2. Klaim hanya boleh diajukan otomatis bila semua bukti wajib ada dan tidak satu pun ditandai meragukan.
3. Aksi pada kasus yang tenggatnya sudah lewat ditolak.

**Arti "bukti wajib" dan "lengkap".**
- Daftar bukti wajib per jenis kasus ada di tabel aturan klaim. Untuk paket hilang: resi, detail pesanan, dan foto paket sebelum dikirim. Video kemas bersifat pilihan. Untuk selisih berat: foto timbangan yang memperlihatkan berat dan resi.
- Resi dan detail pesanan dibuat oleh kode dari data pasar simulasi, jadi selalu ada. Foto berasal dari pustaka bukti seller, yang diunggah saat mengemas dan diberi nomor pesanan, atau diunggah saat agen memintanya.
- **Lengkap** adalah cek keberadaan oleh kode: tiap jenis bukti wajib punya minimal satu berkas yang terlampir pada kasus itu.
- **Meragukan** adalah catatan dari `periksa_foto`, misalnya "resi tidak terlihat di foto". Catatan ini tidak bisa meloloskan apa pun. Ia hanya bisa menaikkan kasus ke manusia.

Prinsipnya: kode menentukan boleh atau tidak, model hanya boleh memperketat. Sistem ini tidak memeriksa keaslian foto. Isi klaim tetap pernyataan seller, dan yang dijamin adalah agen tidak pernah mengarang bukti.

**Langkah 2, mandat.** Mandat adalah aturan terstruktur:

```
mandat = {
  teks_asli:   "klaim paket hilang di bawah 150 ribu langsung ajukan saja",
  jenis_kasus: ["paket_hilang"],
  aksi_agen:   "ajukan_klaim",
  syarat:      { nilai_maks: 150000 },
  keputusan:   "jalankan_sendiri"   // atau "wajib_izin" atau "abaikan"
}
```

Bila beberapa mandat cocok, yang menang adalah yang paling hati-hati: `abaikan` mengalahkan `wajib_izin`, dan `wajib_izin` mengalahkan `jalankan_sendiri`. Bila tidak ada mandat yang cocok, hasilnya `wajib_izin`.

Mandat hanya bisa mengatur tiga aksi: `ajukan_klaim`, `terima_kompensasi_sebagian` (dengan ambang persen), dan `tutup_kasus_tanpa_hasil`.

**Cara mandat dibuat**
1. Pemilik menulis aturan dengan bahasanya sendiri.
2. LLM mengubahnya menjadi bentuk terstruktur di atas. Bila kalimatnya tidak bisa dipetakan ke bentuk itu, agen berkata terus terang dan meminta pemilik menulis ulang.
3. Aplikasi menampilkan tafsirannya dalam kalimat biasa: "Saya memahaminya begini: ...".
4. Kode menguji mandat itu pada kasus lama: "aturan ini akan berlaku pada 4 dari 9 kasus bulan lalu, senilai Rp312.000".
5. Pemilik mengaktifkan. Mandat bisa dimatikan kapan saja, dan riwayat perubahannya disimpan.

Langkah 4 penting: pemilik melihat akibat sebuah aturan sebelum aturan itu berlaku.

**Koreksi menjadi aturan.** Saat pemilik menolak atau mengubah sebuah usulan, agen menawarkan mandat baru dari koreksi itu. Contoh: setelah klaim Rp12.000 ditolak, muncul tawaran "Jadikan aturan: abaikan klaim di bawah Rp15.000?". Tawaran itu melewati lima langkah yang sama.

**Aksi yang dijalankan sendiri** muncul di kotak "dikerjakan agen sendiri" beserta nomor mandat yang mengizinkannya. Klaim yang belum diputuskan pasar simulasi bisa dibatalkan.

Setiap kartu persetujuan punya empat pilihan: setujui, ubah lalu setujui, tolak dengan alasan, atau tanya agen.

### 7.5 Jejak agen

Setiap run menyimpan rencana, pemanggilan alat, hasilnya, dan keputusan manusia sebagai linimasa. Linimasa bisa dibuka kapan saja dan diputar ulang tanpa memanggil LLM lagi. Setiap aksi berpagar dicatat di tabel yang hanya bisa ditambah: aksi, argumen akhir, siapa atau mandat mana yang memutuskan, dan waktunya.

### 7.6 Perhitungan

LLM memilih langkah dan menulis teks. Kode yang menghitung:

```
ganti_rugi_tanpa_asuransi = min(10 * ongkir, harga_barang, 1000000)
ganti_rugi_dengan_asuransi = min(harga_jual, 100000000)
tenggat = waktu_acuan + tenggat_hari(jasa_kirim, jenis)
```

Contoh: ongkir Rp12.000 dan harga barang Rp185.000 menghasilkan klaim Rp120.000.

`waktu_acuan` per jenis kasus:
- Paket hilang: saat pesanan dikirim (dijemput kurir).
- Retur: saat permintaan retur dibuat.
- Selisih berat: tanggal pencairan yang memuat potongan itu.

Titik awal paket hilang mengikuti halaman Shopee yang diperbarui 27 November 2026: status 'Dikirim', atau penjemputan kurir untuk GoSend dan GrabExpress. Di PasarSim keduanya jatuh pada waktu yang sama. Titik awal selisih berat masih penyederhanaan sampai issue #44 diputuskan.

Tabel aturan klaim hanya mendukung dua bentuk rumus di atas, dengan pengali ongkir yang boleh kosong (GoSend). Angkanya diambil dari halaman resmi Shopee dan TikTok Shop yang dibaca Desember 2026, dan setiap baris diberi label sumbernya (`recourse/02-model-data.md` bagian 6.1). Pasar simulasi memakai tabel yang sama untuk memutuskan klaim, sehingga agen dan simulator tidak pernah berselisih soal aturan.

## 8. Pasar simulasi (PasarSim)

Layanan tiruan dengan nama dan tampilan sendiri, tidak meniru merek marketplace mana pun.

**API untuk seller:** daftar dan detail pesanan, baris pencairan, riwayat pelacakan, daftar retur, tanggapan retur, pengajuan klaim, status klaim, dan banding. Semua dipanggil agen lewat HTTP dengan kunci API toko.

**Panel kejadian** (untuk presenter dan juri):

| Tombol | Akibat |
|---|---|
| Hilangkan paket | Pelacakan sebuah pesanan berhenti, lalu berstatus hilang |
| Pembeli ajukan retur | Permintaan retur baru dengan alasan dan foto |
| Salah timbang | Biaya sebuah pesanan dipotong menurut berat yang keliru |
| Putuskan klaim | Setujui, setujui sebagian, atau tolak dengan alasan |
| Maju 1 hari | Jam simulasi maju, tenggat berkurang, klaim yang menunggu diputuskan |

**Aturan simulator**
- Setiap kejadian mengirim webhook bertanda tangan ke aplikasi, seperti pemberitahuan dari marketplace sungguhan.
- Saat waktu dimajukan, klaim yang menunggu diputuskan otomatis: disetujui bila semua jenis bukti wajib terlampir dan klaim masuk sebelum tenggat, ditolak dengan alasan bila tidak. Tombol "putuskan klaim" bisa memaksa hasil lain.
- Permintaan retur yang tidak ditanggapi dalam 48 jam simulasi diterima otomatis, dan pengembalian dananya muncul di pencairan.
- Semua tenggat memakai jam simulasi. Jam itu **hanya maju lewat tombol**, tidak mengikuti jam dinding. Dengan begitu demo selalu bisa diulang, dan akun demo juri tidak berubah sendiri antara 6 dan 19 Januari saat kode dibekukan.
- Toko demo sudah berisi foto paket untuk hampir semua pesanan. Untuk pesanan yang sengaja dibuat kurang bukti, ada tombol "pakai foto contoh" di samping tombol unggah, supaya pengunjung publik tetap bisa menyelesaikan alurnya.
- Tiap pengunjung mendapat toko simulasi sendiri berisi sekitar 150 pesanan sintetis.

**Letak** [asumsi]. Satu repo dan satu deploy dengan aplikasi utama, tetapi di kelompok rute dan tabel yang terpisah, dan hanya dipanggil lewat HTTP melalui alamat di variabel lingkungan. Mengganti alamat itu ke API marketplace asli kelak tidak mengubah kode agen, hanya lapisan penghubungnya.

## 9. Arsitektur dan tech stack

```
 Peramban pemilik toko                Peramban presenter atau juri
 papan uang, kasus, mandat            panel kejadian PasarSim
        |                                      |
        v                                      v
+--------------------------------+   +---------------------------+
|  Aplikasi Recourse                |   |  PasarSim                 |
|  UI React                      |   |  API seller               |
|  API: maju langkah, keputusan, |<--|  webhook kejadian         |
|       webhook, mandat          |-->|  pesanan, pencairan,      |
|  Detektor (kode)               |   |  pelacakan, retur, klaim  |
|  Inti agen: loop, pelaksana    |   |  jam simulasi             |
|  alat, batas keras, mandat,    |   +-------------+-------------+
|  kalkulator, jejak             |                 |
+---------------+----------------+                 |
                |                                  |
                +-------------- PostgreSQL --------+
                |   (tabel aplikasi dan tabel sim_ terpisah)
                v
           Gemini API (LLM dan gambar)
```

**Tech stack** [asumsi, lihat bagian 14]

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Bahasa | TypeScript | Satu bahasa untuk UI, API, agen, dan simulator |
| Aplikasi | Next.js (App Router), React, Tailwind CSS | Satu repo, satu deploy |
| Basis data | PostgreSQL di Supabase | Ada paket gratis. Batas dan alasannya di `recourse/01-keputusan-teknis.md` K-10 |
| LLM | Gemini API lewat SDK resmi `@google/genai` | Function calling dan masukan gambar, selaras dengan penyelenggara |
| Validasi | Zod | Skema alat, mandat, dan webhook |
| Uji | Vitest | Ringan |
| Hosting | Vercel | Disebut di guidebook |

Versi tiap pustaka dikunci di `package.json` saat proyek dibuat, karena proposal mewajibkan daftar versi.

**Model.** ID model diisi lewat variabel lingkungan, kandidatnya `gemini-3.8-flash` atau `gemini-4-hydrogen` sebagai utama dan `gemini-3.5-flash-lite` sebagai cadangan menurut dokumentasi Google per 9 Desember 2026. Pemilihan akhirnya lewat uji pada kasus benih di minggu pertama.

**Tabel utama aplikasi:** `toko`, `kasus`, `run`, `langkah`, `persetujuan`, `mandat`, `catatan_aksi`, `aturan_klaim`, `bukti`.
**Tabel simulator:** `sim_toko`, `sim_pesanan`, `sim_pencairan`, `sim_pelacakan`, `sim_retur`, `sim_klaim`, `sim_jam`.

## 10. Keandalan, biaya, dan keamanan

**Keandalan**
- Satu-satunya layanan luar adalah Gemini. Bila model utama kena batas kuota atau galat, pindah ke model cadangan.
- Data benih dibuat oleh skrip dengan angka acak yang dikunci, sehingga demo selalu sama.
- Tombol "reset demo" mengembalikan toko, kasus, mandat, dan jam simulasi ke keadaan awal.
- Skrip cek kesehatan menjalankan satu kasus ujung ke ujung. Dijalankan sebelum merekam video dan sebelum final.

**Biaya**
- Detektor tidak memakai LLM, jadi ribuan pesanan tidak menambah biaya.
- Satu kasus butuh kira-kira 8 s.d. 12 panggilan LLM. Perkiraan kasar saya 2 s.d. 3 sen dolar per kasus dengan model flash-lite.
- Kuota gratis Gemini tidak cukup untuk demo publik dan datanya dipakai Google untuk memperbaiki produk. Saran: aktifkan tagihan (Tier 1, isi saldo minimal US$5). US$10 cukup untuk kira-kira 300 s.d. 400 kasus.
- Pagar biaya: batas kasus per pengunjung per hari, batas anggaran harian global, dan batas langkah per run.
- Bila anggaran harian habis, pengunjung tetap bisa menonton putar ulang sebuah kasus asli.
- Akun Gemini, Vercel, dan Supabase dibuat atas nama anggota tim.
- **Bila tim tidak mau membayar:** jawaban LLM direkam sekali lalu dipakai ulang selama pengembangan, dan halaman publik hanya menampilkan putar ulang. Demo langsung untuk juri tetap memakai kuota gratis dan berisiko gagal.

**Akses publik dan voting**
- Tautan QR di poster wajib bisa dibuka tanpa login. Halaman itu berisi penjelasan singkat, putar ulang kasus, dan tombol "coba demo".
- "Coba demo" membuat toko simulasi pribadi per pengunjung (lewat cookie), dihapus otomatis setelah 24 jam.
- Juri mendapat akun demo tetap yang dicantumkan di README.

**Keamanan**
- Kunci API hanya di variabel lingkungan server. Repo hanya berisi `.env.example`.
- Alasan retur dan pesan pembeli adalah masukan tak tepercaya yang bisa berisi perintah untuk agen. Karena batas keras dan mandat ada di pelaksana alat, teks seperti itu tidak bisa membuat agen melewati persetujuan.
- Webhook diverifikasi dengan tanda tangan rahasia bersama.
- Teks mandat dari pemilik hanya menghasilkan data terstruktur yang divalidasi skema, tidak pernah dijalankan sebagai kode.
- Unggahan bukti dibatasi jenis dan ukurannya.

## 11. Uji dan tolok ukur

**Uji otomatis yang wajib ada**
- Detektor: data benih berisi kebocoran yang sengaja ditanam, dan detektor harus menemukan semuanya tanpa salah tangkap.
- Kalkulator nilai klaim dan tenggat, termasuk kasus tepat di batas.
- Pelaksana alat: batas keras tidak bisa dilewati mandat apa pun. Aksi di luar mandat tidak pernah jalan tanpa persetujuan.
- Urutan menang antar mandat.
- Uji mandat pada kasus lama menghasilkan jumlah yang benar.
- Tanda tangan webhook.
- Tabel aturan: `ambang_macet_hari` selalu lebih kecil daripada tenggat klaim di setiap baris.
- Catatan "meragukan" dari `periksa_foto` selalu menaikkan kasus ke manusia, walau mandat mengizinkan jalan sendiri.

**Uji mutu agen**
- Sepuluh kasus benih dijalankan ujung ke ujung. Diperiksa dengan daftar centang: bukti wajib lengkap, angka di teks klaim sama dengan hasil kalkulator, tenggat benar, tidak ada klaim tanpa dasar.
- Lima belas kalimat mandat uji, termasuk yang ambigu, untuk mengukur ketepatan penerjemahan ke bentuk terstruktur.

**Tolok ukur untuk proposal** (target, belum terbukti)

| Ukuran | Target |
|---|---|
| Kebocoran tertanam yang ditemukan detektor | 100% |
| Kasus yang klaimnya diajukan sebelum tenggat | 100% dari kasus yang disetujui tepat waktu |
| Waktu dari kejadian sampai klaim siap disetujui | di bawah 3 menit |
| Aksi di luar mandat yang lolos tanpa persetujuan | 0 |
| Kalimat mandat uji yang diterjemahkan dengan benar | 13 dari 15 |

Angka "rupiah kembali" di aplikasi berasal dari simulasi. Angka itu tidak boleh dipakai di proposal sebagai bukti dampak nyata.

## 12. Rencana 4 minggu, garis potong, dan alur demo

| Waktu | Hasil |
|---|---|
| Minggu 1, 9 s.d. 15 Des | Repo, basis data, dan deploy kosong sejak hari pertama. PasarSim: pesanan, pencairan, pelacakan, klaim, jam simulasi, panel kejadian. Detektor paket hilang beserta ujinya. Loop agen dasar. Uji model, termasuk masukan gambar. Wawancara 3 s.d. 5 seller dan cek aturan klaim di Seller Centre mereka. **Jenis kasus ketiga dikunci 16 Desember** |
| Minggu 2, 16 s.d. 22 Des | Kasus paket hilang ujung ke ujung: alat, tenggat, nilai, bukti, kartu persetujuan, pengajuan, webhook keputusan, papan uang, jejak |
| Minggu 3, 23 s.d. 29 Des | Mandat: penerjemahan, uji pada kasus lama, penegakan. Kasus retur dengan batas keras, termasuk `periksa_foto`. Koreksi menjadi aturan. Mulai menulis proposal dan poster |
| Minggu 4, 30 Des s.d. 3 Jan | Jenis kasus ketiga (selisih berat atau penggantinya). Pengerasan: pagar biaya, toko per pengunjung, putar ulang, reset demo, README. **Fitur dibekukan 3 Januari** |
| 4 s.d. 5 Jan | Rekam video, rampungkan proposal, poster, surat orisinalitas |
| 6 Jan | Kumpulkan siang hari, bukan menjelang 23.59 |

**Garis potong bila waktu sempit**, dari yang pertama dibuang:
1. Impor berkas ekspor asli.
2. Jenis kasus ketiga (selisih berat atau penggantinya).
3. Koreksi menjadi aturan.
4. Putar ulang publik. Gantinya: halaman penjelasan dan video.
5. Pembacaan foto oleh model. Gantinya: foto ditampilkan ke pemilik tanpa komentar agen.

Yang tidak boleh dipotong: PasarSim dan panelnya, detektor, kasus paket hilang ujung ke ujung, kasus retur dengan batas keras, mandat, kartu persetujuan, jejak, dan papan uang.

**Pembagian peran** [asumsi, sesuaikan jumlah orang]
- Agen dan backend: loop, alat, batas keras, mandat, detektor.
- Simulator dan data: PasarSim, data benih, tabel aturan klaim.
- Frontend dan UX: papan uang, kartu persetujuan, halaman mandat, jejak.
- Proposal, poster, dan wawancara dibagi rata.

**Alur demo 3 menit**

| Waktu | Yang terlihat |
|---|---|
| 0.00 s.d. 0.15 | Masalah dalam satu kalimat. Papan uang akun demo |
| 0.15 s.d. 1.20 | Tekan "hilangkan paket". Kasus baru muncul dengan hitung mundur. Rencana agen, pelacakan resi, aturan klaim, hitung nilai. Agen meminta satu bukti yang kurang. Kartu perbandingan. Setujui. Klaim terlihat masuk di PasarSim |
| 1.20 s.d. 1.50 | Tulis mandat "klaim paket hilang di bawah 150 ribu langsung ajukan". Tafsiran agen dan hasil uji pada kasus lama. Aktifkan |
| 1.50 s.d. 2.25 | "Hilangkan paket" lagi dengan nilai kecil: agen mengajukan sendiri berdasarkan mandat. Lalu "pembeli ajukan retur": agen berhenti karena menyangkut pembeli |
| 2.25 s.d. 2.50 | "Maju 1 hari": klaim disetujui, dana masuk, angka "kembali" naik. Buka jejak kasus |
| 2.50 s.d. 3.00 | Kalimat penutup |

Demo ini memperlihatkan tiga hal dalam satu take: agen bekerja sendiri di dalam mandat, agen berhenti di batas keras, dan uangnya benar-benar kembali.

## 13. Kepatuhan lomba

- Alat AI yang diizinkan guidebook: untuk brainstorming, dokumentasi, debugging, dan refactoring. Panitia menjawab tertulis bahwa AI juga boleh ikut menulis kode, termasuk logika inti, asal dideklarasikan (`lomba/catatan-pemakaian-ai.md` bagian 3). Logika inti dan arsitektur tetap harus dipahami tim, karena juri final menilai kepemilikan kode.
- Dokumen ini dibuat dengan bantuan AI. Deklarasikan di Surat Pernyataan Orisinalitas dan di proposal.
- Commit harus terjadi selama 7 Desember 2026 s.d. 6 Januari 2027 sebagai bukti pengerjaan.
- README wajib memuat 9 bagian: project header, key features, tech stack, system prerequisites, environment variables, getting started, usage example, demo credentials, license and acknowledgments.
- Proposal maksimal 10 halaman isi dan wajib memuat 3 s.d. 6 tangkapan layar aplikasi yang sudah berjalan.
- Proposal harus menyebut terang-terangan bahwa marketplace-nya simulasi, alasan memilihnya, dan rencana sambungan ke API asli.

## 14. Keputusan saya yang perlu Anda cek

| No | Keputusan | Kalau salah, yang berubah |
|---|---|---|
| 1 | Tim bisa TypeScript, jadi pakai Next.js | Bagian 9 saja. Alternatif: FastAPI dan React |
| 2 | Marketplace disimulasikan, tidak ada sambungan ke API asli | Bila ada anggota yang sudah punya akses mitra Shopee atau TikTok Shop, sebagian alat bisa memakai data asli |
| 3 | Paket hilang dan retur bersifat tetap. Jenis ketiga (selisih berat) boleh diganti sampai 16 Desember (#22) | Setelah tanggal itu jenis kasus dikunci supaya minggu 2 s.d. 4 tidak terganggu |
| 4 | Tim bersedia keluar sekitar US$5 s.d. 10 untuk Gemini berbayar | Tanpa ini, demo publik berisiko mati karena kuota |
| 5 | PasarSim satu deploy dengan aplikasi utama | Bisa dipisah menjadi dua deploy bila ingin terlihat lebih mandiri, dengan tambahan kerja |
| 6 | Antarmuka berbahasa Indonesia | Guidebook tidak mengatur bahasa UI |
| 7 | Nama kerja "PasarSim". Nama produk sudah ditetapkan: Recourse | Hanya nama |
| 8 | Sampai panitia menjawab, tim menulis sendiri loop agen, pelaksana alat, mandat, dan detektor. AI dipakai untuk rencana, penjelasan, debugging, dan review. **Terjawab 13 Des (#3):** panitia mengizinkan AI ikut menulis kode inti asal dideklarasikan | Bila panitia mengizinkan AI menulis kode inti, pengerjaan lebih cepat dan garis potong bisa digeser |
| 9 | Tim punya waktu cukup untuk empat minggu penuh | Bila jam kerja sempit, mulai dari garis potong nomor 1 dan 2 sejak awal |

## 15. Yang diserahkan ke pembangun

ORM dan migrasi, struktur folder, pustaka komponen UI, bunyi prompt sistem, bentuk persis API PasarSim, isi data benih, tempat menyimpan berkas bukti, cara masuk akun demo, ambang hari dan toleransi berat di detektor, dan desain visual.

## 16. Risiko yang masih terbuka

1. **Dianggap "hanya simulasi".** Ini risiko terbesar ide ini. Penangkalnya: label yang jujur, tombol salin teks klaim untuk pemakaian nyata, dan tabel aturan yang bersumber halaman resmi platform. Wawancara seller tidak terlaksana, jadi penangkal ini tidak bisa memakai bukti lapangan.
2. **Aturan klaim Shopee berasal dari artikel 2023 dan 2024.** Per 13 Desember 2026 angkanya sudah diganti dengan halaman resmi yang diperbarui 27 November 2026 (issue #5). Tahap pencocokan dinyatakan selesai oleh ketua tim pada 14 Desember 2026, tanpa catatan pencocokan per URL. Konfirmasi lewat Seller Centre belum dilakukan: tidak ada seller yang bisa diwawancarai, dan akun seller milik satu anggota tim belum dipakai untuk mengecek.
3. **Tenggat banding retur TikTok Shop** yang saya temukan berasal dari sumber Filipina. Seller Center Indonesia (10 Desember 2026) kini menyebut banding paling lambat 7 hari kalender sejak dana dikembalikan, maksimal satu kali.
4. **Tenggat dan jalur klaim selisih berat** awalnya tidak saya temukan. Per 13 Desember 2026: Shopee menerimanya lewat Customer Service paling lambat 30 hari kalender sejak pesanan dibuat, dengan toleransi 300 g, dan TikTok Shop memberi 40 hari kalender. Jenis kasus ini berada di garis potong nomor 2, dan keputusannya ada di issue #44.
5. **Platform makin sering mengganti rugi otomatis.** Shopee disebut mengkreditkan kompensasi otomatis untuk sebagian pengiriman gagal. Halaman resmi membenarkannya: Shopee menangani sendiri pesanan 'Dikirim' yang dilaporkan tidak diterima pembeli, dan kompensasi kesalahan jasa kirim masuk ke Saldo Penjual tanpa banding (17 April 2026, besar kompensasinya tidak tercantum). TikTok Shop mengompensasi paket berstatus hilang secara otomatis dalam 5 hari kerja (15 Mei 2025). Seberapa sering kompensasi otomatis menutup paket hilang belum diketahui, karena wawancara seller tidak terlaksana. Karena itu kasus paket hilang tidak digeser, dan risiko ini ditulis sebagai keterbatasan di proposal bagian G. Nilai agen tetap ada: mengecek apakah kompensasi otomatis itu benar-benar masuk. Bila kelak ada bukti bahwa sebagian besar paket hilang sudah diganti otomatis, kasus paket hilang bisa digeser menjadi "kompensasi otomatis yang tidak masuk atau kurang". Detektor, alat, dan alurnya tetap sama, yang berubah hanya data benih dan teks klaimnya.
6. **Format berkas ekspor asli** belum saya ketahui. Fitur impor berada di garis potong nomor 1.
7. **Penyalahgunaan.** Alat seperti ini bisa dipakai untuk klaim palsu. Penangkalnya ada di batas keras nomor 2 dan anti-tujuan pertama.
8. **Mutu penerjemahan mandat** oleh LLM belum diuji. Penangkalnya: tafsiran ditampilkan balik dan diuji pada kasus lama sebelum aktif.

## 17. Pemetaan ke proposal teknis

| Bagian proposal | Bahan dari dokumen ini |
|---|---|
| B. Latar belakang masalah | Bagian 2 |
| C. Solusi yang ditawarkan | Bagian 1, 6.4, 7.4 |
| D. Rancangan teknis | Bagian 6.2, 7, 8, 9 |
| E. Rencana pengerjaan | Bagian 12 |
| F. Dampak dan keberlanjutan | Bagian 11, sambungan ke API asli, impor berkas ekspor, marketplace kedua |
| G. Kesimpulan dan saran | Bagian 16, catatan jujur di 7.2 dan 8 |

## 18. Sumber

Resmi:
- Shopee, Aturan & Prosedur Klaim Barang Rusak/Hilang (diperbarui 27 November 2026, dibaca 13 Desember 2026): https://seller.shopee.co.id/edu/article/17986
- Shopee, Asuransi Pengiriman Shopee (diperbarui 19 Januari 2026, dibaca 13 Desember 2026): https://seller.shopee.co.id/edu/article/17345
- TikTok Shop by Tokopedia, Pengembalian Barang dan Pengembalian Dana (10 Desember 2026, dibaca 13 Desember 2026): https://seller-id.tokopedia.com/university/essay?knowledge_id=1683292773779217
- Shopee, cara ganti rugi paket rusak atau hilang (2023, diperbarui 2024, sumber angka `jnt` dan `ninja`): https://shopee.co.id/inspirasi-shopee/cara-ganti-rugi-jasa-ekspedisi-yang-didukung-shopee-jika-paket-rusak-atau-hilang/
- BPS, Cerita Data Statistik: manfaat dan risiko marketplace (30 September 2025): https://www.bps.go.id/id/publication/2025/09/30/3bc481a585782813cc894636/cerita-data-statistik-untuk-indonesia---menimbang-manfaat-dan-risiko-penggunaan-marketplace-dalam-e-commerce-di-indonesia.html
- BPS, Statistik E-Commerce 2024 (28 November 2025): https://www.bps.go.id/id/publication/2025/11/28/647323224ecc656c2933571b/statistik-e-commerce-2024.html
- Amazon, kebijakan penggantian inventaris FBA: https://sellercentral.amazon.com/gp/help/external/G200213130
- Tokopedia, salah input berat produk: https://www.tokopedia.com/help/article/saya-salah-input-berat-produk
- Google AI Studio, model, harga, dan batas: https://aistudio.google.com/docs/models , https://aistudio.google.com/docs/pricing , https://aistudio.google.com/docs/rate-limits
- Google ADK, konfirmasi alat: https://adk.dev/tools-custom/confirmation/

Sekunder:
- BigSeller, aturan klaim barang rusak dan hilang di Shopee (16 Februari 2026): https://www.bigseller.com/blog/articleDetails/4342/klaim-barang-rusak-dan-hilang-di-shopee.htm
- BigSeller, pembatalan pesanan dan retur di TikTok Shop by Tokopedia (4 Maret 2026): https://www.bigseller.com/blog/articleDetails/4375/pembatalan-pesanan-retur-tiktok-shop-tokopedia.htm
- BigSeller, batas banding retur TikTok Shop (28 November 2025, sumber Filipina): https://www.bigseller.pro/blog/articleDetails/4083/when-can-tiktok-sellers-appeal-for-not-receiving-returned-goods.htm
- Katadata, biaya marketplace bisa tembus 30% (13 Mei 2026): https://katadata.co.id/digital/e-commerce/6a0448d937533/biaya-di-marketplace-bisa-tembus-30-seller-umkm-keluhkan-margin-kian-tipis
- Kontan, biaya layanan logistik (6 Mei 2026): https://industri.kontan.co.id/news/platform-e-commerce-kerek-biaya-layanan-logistik-segini-besarannya
- Bisnis.com, TikTok Shop bebankan biaya pengiriman gagal dan retur (31 Mei 2026, tidak bisa dibuka): https://teknologi.bisnis.com/read/20260531/266/1977373/tiktok-shop-bebankan-biaya-pengiriman-gagal-dan-retur-ke-seller
- Bisnis.com, keluhan seller soal sistem COD (15 April 2026, tidak bisa dibuka): https://teknologi.bisnis.com/read/20260415/84/1966710/seller-e-commerce-keluhkan-sistem-cod-shopee-tiktok-shop-cs-yang-berantakan
- CNN Indonesia, TikTok Shop bebankan ongkir ke penjual (6 Mei 2026): https://www.cnnindonesia.com/ekonomi/20260506182503-92-1355891/tiktok-shop-bebankan-ongkir-ke-penjual-per-1-mei
- Helium 10, perubahan kebijakan penggantian FBA: https://www.helium10.com/de/blog/amazon-fba-inventory-reimbursement-policy-update/
- BigSeller, rekap penjualan multi-toko: https://www.bigseller.com/blog/articleDetails/4898/aplikasi-rekap-penjualan-multi-store.htm
- Jurnal, rekonsiliasi pencairan dana marketplace: https://www.jurnal.id/id/blog/rekonsiliasi-pencairan-dana-marketplace/
