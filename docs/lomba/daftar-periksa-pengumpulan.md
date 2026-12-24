# Daftar Periksa Pengumpulan

Untuk: seluruh tim. Dipakai pada 3 sampai 6 Januari 2027, lalu lagi bila lolos final.
Sumber: guidebook Tech League 2026, bidang Software Development. Bila guidebook atau pengumuman panitia berbeda dengan berkas ini, guidebook dan pengumuman yang berlaku. Baca ulang guidebook sebelum mengumpulkan.

`Nama Tim` dan `Nama Ketua Tim` di nama berkas diganti dengan nama yang sama persis dengan yang didaftarkan.

Yang terdaftar, dicek ketua di Dashboard Peserta pada 13 Desember 2026 (#4):

- Nama tim: `git push --force` (huruf kecil semua, dua tanda hubung sebelum `force`)
- Nama ketua: `Dion Kobi`
- Contoh nama berkas lengkap: `SoftDev_git push --force_Dion Kobi_Proposal.pdf`

## 1. Linimasa

| Tanggal | Kejadian | Catatan |
|---|---|---|
| 7 sampai 9 Des 2026 | Early bird registration | Berakhir 9 Desember |
| 10 Des 2026 sampai 4 Jan 2027 | Registrasi reguler | |
| 7 Des 2026 sampai 6 Jan 2027 | Masa pengerjaan | Semua commit harus jatuh di rentang ini |
| 3 Jan 2027 | **Pembekuan fitur (target tim)** | Tag `v1.0.0` |
| 6 Jan 2027, 23.59 WIB | **Batas pengumpulan karya** | Terlambat 1 menit ditolak sistem. Target tim: sebelum 15.00 |
| 7 sampai 10 Jan | Seleksi | |
| 11 Jan | Pengumuman finalis | Konfirmasi hadir paling lambat 11 Jan 23.59 |
| 11 sampai 19 Jan | Voting | Tautan video dan *deployment* harus tetap hidup |
| 12 Jan | Technical meeting | |
| 16 Jan, 23.59 WIB | Batas pitch deck | |
| 17 Jan | Final | 10 menit presentasi dan demo, 10 menit tanya jawab |
| 20 Jan | Pengumuman juara | |
| 30 Jan | Awarding | |

## 2. Yang dikumpulkan pada 6 Januari

| No | Berkas | Bentuk | Nama berkas |
|---|---|---|---|
| 1 | Proposal teknis | PDF, maks 10 MB | `SoftDev_Nama Tim_Nama Ketua Tim_Proposal` |
| 2 | Poster | JPG atau PNG, maks 5 MB | `SoftDev_Nama Tim_Nama Ketua Tim_Poster` |
| 3 | Surat pernyataan orisinalitas | PDF, maks 2 MB | `SoftDev_Nama Tim_Nama Ketua Tim_Orisinalitas` |
| 4 | Video demo | Tautan YouTube Unlisted atau Google Drive | |
| 5 | Repositori | Tautan repo publik | |
| 6 | *Deployment* | Tautan aplikasi yang hidup, beserta kredensial demo | |

Berkas yang tidak sesuai format dikurangi 5 poin. Video di luar rentang durasi dikurangi 5 poin.

## 3. Proposal

**Format**
- [ ] A4 potret. Margin kiri 4 cm, atas, kanan, dan bawah 3 cm.
- [ ] Times New Roman. Judul 14 pt, isi 12 pt. Spasi 1,5. Rata kiri-kanan.
- [ ] Isi (bagian B sampai G) paling banyak 10 halaman.
- [ ] Daftar pustaka paling banyak 1 halaman, gaya IEEE.
- [ ] Lampiran paling banyak 5 halaman.
- [ ] Potongan kode paling banyak 10 baris per blok, Courier New 10 pt.
- [ ] Sampul memakai templat resmi.
- [ ] PDF di bawah 10 MB. Nama berkas benar.

**Isi**
- [ ] A Sampul. B Latar belakang masalah. C Solusi. D Rancangan teknis. E Rencana pengerjaan. F Dampak dan keberlanjutan. G Kesimpulan dan saran. H Daftar pustaka. I Lampiran.
- [ ] Bagian C memuat 3 sampai 5 fitur utama, keunggulan, dan pembagian peran agen dan manusia.
- [ ] Bagian D memuat diagram arsitektur, alur pengguna dan agen, spesifikasi integrasi AI, dan tech stack beserta versi.
- [ ] Lampiran memuat 3 sampai 6 tangkapan layar aplikasi yang sudah berjalan, masing-masing berketerangan satu baris.
- [ ] Proposal menyebut terang-terangan bahwa marketplace-nya simulasi, alasannya, dan rencana sambungan ke API asli.
- [ ] Tidak ada rupiah dari simulator yang ditulis sebagai bukti dampak. Angka tolok ukur ditulis "pada data simulasi".
- [ ] Deklarasi pemakaian AI ada dan sama isinya dengan surat orisinalitas.
- [ ] Setiap angka dan klaim fakta punya nomor rujukan, dan setiap rujukan di daftar pustaka dipakai di isi.
- [ ] Tidak ada penanda `[ISI: ...]` yang tersisa.
- [ ] Dibaca ulang dari PDF hasil ekspor, bukan dari dokumen sumber: nomor halaman, gambar yang terpotong, tabel yang pecah.

## 4. Poster

- [ ] Potret 4:5, 1080 x 1350 piksel. JPG atau PNG di bawah 5 MB. Nama berkas benar.
- [ ] Memuat identitas tim, judul karya, arsitektur atau fitur utama, visual antarmuka, dan kode QR.
- [ ] Kode QR menuju tautan yang bisa dibuka tanpa login. Dipindai dengan dua ponsel berbeda, memakai data seluler.
- [ ] Teks terkecil masih terbaca di layar ponsel tanpa diperbesar.
- [ ] Label "simulasi" terlihat bila poster menampilkan angka rupiah.
- [ ] Tangkapan layar di poster berasal dari versi yang sama dengan *deployment*.

## 5. Surat pernyataan orisinalitas

- [ ] Memakai templat resmi panitia.
- [ ] Ditandatangani ketua tim.
- [ ] Memuat deklarasi alat AI, sesuai `docs/lomba/catatan-pemakaian-ai.md`. Tanpa deklarasi berarti diskualifikasi.
- [ ] PDF di bawah 2 MB. Nama berkas benar.

## 6. Video demo

- [ ] Durasi 90 detik sampai 3 menit. Cek angka durasi di pemutar sesudah diunggah.
- [ ] Minimal 720p.
- [ ] Satu kali rekam tanpa potongan.
- [ ] Menampilkan alur inti, eksekusi agen yang nyata, dan titik kendali manusia.
- [ ] Semua data sintetis. Tidak ada nama, alamat, nomor telepon, atau kunci API yang terlihat, termasuk di tab peramban lain dan di notifikasi.
- [ ] Versi aplikasi di video sama dengan *deployment*.
- [ ] YouTube Unlisted atau Google Drive dengan akses "siapa saja yang memiliki tautan".
- [ ] Tautan dibuka dari jendela penyamaran dan dari ponsel yang tidak masuk akun.
- [ ] Tautan tetap aktif paling tidak sampai 19 Januari. Jangan menghapus atau mengganti berkasnya.

## 7. Repositori

- [ ] Publik, dan bisa dibuka dari jendela penyamaran.
- [ ] README memuat 9 bagian: project header, key features, tech stack, system prerequisites, environment variables, getting started, usage example, demo credentials, license and acknowledgments.
- [ ] Tanggal commit pertama tidak lebih awal dari 7 Desember 2026 dan commit terakhir tidak lebih akhir dari 6 Januari 2027.
- [ ] Riwayat commit menunjukkan pengerjaan bertahap oleh anggota tim, bukan satu commit besar.
- [ ] Tidak ada rahasia di repo maupun di riwayatnya. `.env.example` ada dan tidak berisi nilai asli.
- [ ] `LICENSE` ada. Daftar library dan lisensinya ada.
- [ ] Orang lain bisa menjalankan aplikasi dari README saja (sudah dicoba di mesin bersih).

## 8. Deployment dan akun demo

- [ ] Alamat produksi dibangun dari commit bertanda `v1.0.0`. Hash commit: `[ISI]`
- [ ] `npx tsx skrip/cek-kesehatan.ts https://<alamat-produksi>` lulus pada hari pengumpulan.
- [ ] "Coba demo" bekerja tanpa login dari jendela penyamaran.
- [ ] Dua kode akses akun tetap bekerja dan tertulis di README serta di formulir pengumpulan.
- [ ] Reset demo mengembalikan papan ke Rp947.000 ditemukan.
- [ ] Saldo penyedia model cukup untuk masa seleksi dan voting, dan 9router hidup di alamat https publik sampai penjurian selesai. Batas harian di variabel lingkungan sudah dipasang.
- [ ] `/putar-ulang` tampil.
- [ ] Label "SIMULASI, bukan marketplace sungguhan" terlihat di PasarSim.
- [ ] Paket hosting dan basis data tidak akan kedaluwarsa sebelum 20 Januari.

## 9. Saat mengumpulkan

- [ ] Semua berkas diperiksa oleh anggota yang tidak membuatnya.
- [ ] Nama tim dan nama ketua di tiap nama berkas sama persis, termasuk huruf besar dan spasi.
- [ ] Formulir diisi dan dikirim sebelum pukul 15.00 WIB pada 6 Januari.
- [ ] Tangkapan layar halaman konfirmasi dan surel konfirmasi disimpan.
- [ ] Semua tautan di formulir dibuka sekali lagi dari jendela penyamaran sesudah dikirim.

## 10. Masa pembekuan (7 Januari sampai final)

Sesudah batas pengumpulan, kode, arsitektur, dan fitur inti tidak boleh diubah.

| Boleh | Tidak boleh |
|---|---|
| *Restart* layanan | Commit baru yang mengubah kode |
| *Redeploy* commit yang sama | Menambah atau mengubah fitur |
| Perpanjangan *hosting* | Mengubah arsitektur |
| Isi ulang kuota atau ganti kunci API | Memperbaiki galat dengan mengubah kode |
| Reset dan penambahan akun demo berdata *dummy* | |
| Merekam video cadangan | |

- [ ] Tiap pagi selama 7 sampai 19 Januari: buka alamat produksi, jalankan `cek-kesehatan`, cek saldo penyedia model, dan pastikan 9router masih menjawab. Bagi giliran antar anggota. Jangan dilewati: pengecekan ini juga menjaga proyek Supabase gratis supaya tidak dijeda karena sepi (`docs/recourse/01-keputusan-teknis.md` K-10).
- [ ] Bila basis data Supabase terlanjur dijeda, pemilik akun membuka dashboard dan menekan **Resume project**, lalu jalankan `cek-kesehatan` lagi.
- [ ] Bila ragu apakah suatu tindakan termasuk perawatan, tanya panitia dulu.

## 11. Bila lolos final

**Paling lambat 11 Januari 23.59**
- [ ] Konfirmasi kehadiran.

**12 Januari**
- [ ] Ikut technical meeting. Catat urutan tampil, cara berbagi layar, dan aturan teknis demo.

**Paling lambat 16 Januari 23.59**
- [ ] Pitch deck: PDF, maks 20 MB, maks 15 slide, nama `SoftDev_Nama Tim_Nama Ketua Tim_PitchDeck`.
- [ ] Pitch deck memuat daftar library beserta lisensi, dan deklarasi AI.
- [ ] Video cadangan direkam dari versi yang sama dengan *deployment*.

**Latihan**
- [ ] Presentasi dan demo langsung muat dalam 10 menit, dilatih minimal tiga kali dengan pencatat waktu.
- [ ] Demo dilatih dari akun yang baru direset, dengan urutan "hilangkan paket" sebelum jam dimajukan.
- [ ] Rencana bila demo gagal: waktu pemulihan hanya 2 menit. Urutannya reset akun, pindah ke akun kedua, lalu video cadangan. Tiap anggota tahu siapa melakukan apa.
- [ ] Tiap anggota bisa menjawab pertanyaan tentang bagian kode yang ia tulis. Rubrik final: demo langsung 30%, penguasaan teknis dan tanya jawab 25%, fungsionalitas dan stabilitas 20%, presentasi dan pitch deck 15%, UI/UX 10%.

**Pertanyaan juri yang hampir pasti muncul. Siapkan jawaban satu menit untuk masing-masing.**

| Pertanyaan | Bahan jawaban |
|---|---|
| "Ini kan hanya simulasi?" | Rancangan bagian 8 dan bagian 16 nomor 1: alasan, label jujur, tombol salin teks klaim, tabel aturan bersumber halaman resmi platform |
| "Apa bedanya dengan chatbot?" | Loop bertahap, alat, jeda dan lanjut, aksi nyata ke PasarSim (`04-spesifikasi-agen.md` bagian 2 sampai 6) |
| "Bagaimana kalau modelnya salah atau berhalusinasi?" | Angka dari kode, validator teks, gerbang, batas keras (`04` bagian 7 dan 10) |
| "Bagaimana kalau pembeli menyuntikkan perintah?" | Adegan prasetel `suntikan`, `teks_pihak_luar`, retur selalu ke pemilik |
| "Apa yang terjadi kalau server mati di tengah aksi?" | Jeda sebagai pemanggilan yang belum dijawab, kunci idempotensi, urutan tulis (`01` K-03) |
| "Bagian mana yang kalian tulis sendiri?" | `docs/lomba/catatan-pemakaian-ai.md` bagian 5 |
| "Dari mana kalian tahu ini masalah nyata?" | Jawab jujur: wawancara seller tidak terlaksana. Tunjukkan aturan resmi yang tenggatnya pendek dan beragam, sumber di proposal bagian B, dan keterbatasan di bagian G (`docs/lomba/sintesis-wawancara.md` bagian 5) |
| "Bagaimana menyambungkannya ke marketplace asli?" | Batas modul PasarSim, `KlienPasar` sebagai satu-satunya pintu, rencana di proposal bagian F |

## 12. Rubrik sebagai alat periksa terakhir

Sebelum mengumpulkan, baca karya sendiri dengan kacamata rubrik preliminary dan tulis satu kalimat bukti untuk tiap baris.

| Kriteria | Bobot | Bukti kami |
|---|---|---|
| Agen AI | 25% | |
| Fungsionalitas | 20% | |
| Masalah dan solusi | 20% | |
| Arsitektur | 15% | |
| UI/UX dan poster | 10% | |
| Dampak | 10% | |

Baris yang kalimat buktinya sulit ditulis adalah baris yang paling lemah. Perbaiki di proposal dan video selagi masih ada waktu.
