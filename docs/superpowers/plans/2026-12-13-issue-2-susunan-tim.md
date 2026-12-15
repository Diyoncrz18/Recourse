# Rencana Eksekusi Issue #2: Susunan Tim dan Cara Mengambil Issue

- Issue: https://github.com/Diyoncrz18/Recourse/issues/2 (milestone M0 Persiapan, label `jenis:keputusan`)
- Disusun: 13 Desember 2026, dengan bantuan AI, dari jawaban ketua tim (Dion) di sesi yang sama
- Tenggat menurut indeks bagian 5 nomor 3: 10 Desember, jadi sudah terlambat. Targetnya selesai 14 Desember, sebelum M1 berjalan penuh.
- Pelaksana: tahap A oleh Dion, tahap B oleh setiap anggota, tahap C oleh agen AI setelah tahap B lengkap
- Status: tahap C dikerjakan 13 Desember atas permintaan ketua, sebelum komentar tahap B masuk. Ketua lalu memutuskan jam kerja fleksibel, sehingga komentar data anggota tidak ditunggu.

## 1. Keputusan yang sudah diambil ketua tim

| Anggota | Peran | Akun GitHub | Akses repo per 13 Desember |
|---|---|---|---|
| Dion | Ketua tim | `Diyoncrz18` | admin |
| Jordan | Anggota | `Jordannst` | undangan belum diterima |
| Adit | Anggota | `adithiachristian7` | undangan belum diterima |
| Adriel | Anggota | `adrielwalintukan` | undangan belum diterima |

Pasangan nama dan akun di atas ditebak dari nama akunnya [asumsi]. Setiap anggota memastikannya di langkah B2.

- **Semua anggota bisa TypeScript**, jadi issue berlabel `inti` bisa diambil siapa saja.
- **Tidak ada pemilik jalur tetap.** Issue tidak di-assign di depan. Setiap anggota mengambil issue berikutnya yang siap, lalu meng-assign dirinya sendiri sebagai tanda bahwa ia segera mengerjakannya. Urutannya tetap dari nomor kecil ke nomor besar, supaya tidak ada yang menunggu orang lain.

## 2. Beda dengan rencana awal

Issue #2 dan indeks bagian 5 nomor 3 semula meminta "nama pemilik tiga jalur". Keputusan ketua menggantinya dengan model ambil sendiri. Akibatnya:

- **Label jalur** (`jalur:agen-backend`, `jalur:simulator-data`, `jalur:frontend`) tetap dipakai, tetapi hanya sebagai penanda bagian kode dan dokumen mana yang perlu dibaca, bukan sebagai pemilik.
- **"Selesai bila" issue #2** diganti menjadi daftar di bagian 6 rencana ini.
- **Tinjauan PR berlabel `inti`** di `05` bagian 14 semula dibaca "anggota dari jalur lain". Aturan itu diganti menjadi "anggota yang tidak menulisnya", supaya setiap bagian inti bisa dijelaskan minimal oleh dua orang kepada juri.
- **Pembagian peran di proposal** (`docs/lomba/kerangka-proposal.md` baris 130) diisi dari daftar issue yang ditutup tiap anggota, bukan dari jalur.

## 3. Aturan mengambil issue

Aturan ini ditulis ke `docs/2026-12-13-rencana-issue-github.md` bagian 3 di tahap C, menggantikan butir 1 di sana.

**Issue siap** adalah issue yang terbuka, belum di-assign, dan semua issue di bagian "Butuh"-nya sudah ditutup.

1. **Cari issue siap bernomor terkecil.**
   - Tampilkan issue terbuka yang belum di-assign: `gh issue list --state open --search "no:assignee sort:created-asc" --limit 10`.
   - Mulai dari nomor terkecil, buka issue-nya, lalu cek bagian "Butuh". Bila ada yang belum ditutup, lanjut ke nomor berikutnya.
   - Sampai #54 memutuskan temuan 1 di berkas tinjauan, cek juga baris "Consumes" di task rencana fase untuk #13, #14, #15, dan #17. Kolom "Butuh" keempat issue itu belum lengkap.
2. **Assign diri sendiri sebelum membuat cabang**, lewat tombol "assign yourself" di halaman issue atau `gh issue edit <nomor> --add-assignee @me`. Assign adalah janji mulai hari itu.
3. **Satu issue kode per orang** pada satu waktu. Issue nonkode dan issue keputusan boleh dipegang bersamaan dengan issue kode.
4. **Bila dua orang meng-assign issue yang sama**, yang tercatat lebih dulu di linimasa issue yang melanjutkan. Orang kedua melepas assign-nya dan mengambil issue siap berikutnya.
5. **Berhenti sebelum selesai.** Centang langkah rencana yang sudah selesai, push cabang, tulis posisi terakhir sebagai komentar di issue, lalu lepas assign dengan `gh issue edit <nomor> --remove-assignee @me`.
6. **Tidak ada issue kode yang siap.** Ambil issue nonkode yang siap, tinjau PR yang menunggu, atau kerjakan bagianmu di #54.
7. **Assign tanpa kabar.** Issue yang di-assign tetapi tidak punya cabang, commit, atau komentar baru selama 24 jam ditanyakan di grup tim. Bila tidak ada jawaban sampai hari berikutnya, ketua boleh melepas assign-nya [asumsi: angka 24 jam bisa diubah tim].
8. **Issue yang memang harus ketua**: #4 (pendaftaran atas nama ketua). Dion meng-assign dirinya saat mengambilnya, sama seperti issue lain.

## 4. Hambatan di hari-hari pertama

Model ambil sendiri tidak menghapus rantai ketergantungan di awal fase 1: #6 (kerangka) harus selesai sebelum #7 (skema), dan #7 sebelum hampir semua issue M1 lainnya. Jadi selama #6 dan #7 berjalan, hanya satu orang yang bisa menulis kode.

Issue siap per 13 Desember: #3, #4, #5, #54 (nonkode dan keputusan), dan #6 (kode). Contoh pembagian saat empat orang mengambil berurutan:

| Urutan ambil | Issue | Catatan |
|---|---|---|
| 1 | #3 Pertanyaan ke panitia | Jawabannya menentukan batas AI untuk issue `inti` |
| 2 | #4 Pendaftaran | Diambil Dion |
| 3 | #5 Wawancara seller | Berjalan beberapa hari, bisa dipegang bersamaan dengan issue kode |
| 4 | #6 Kerangka dan deploy | Satu-satunya issue kode yang siap |

Setelah #7 di-merge, tiga jalur terbuka bersamaan dan semua orang bisa mengambil issue kode.

## 5. Langkah eksekusi

### Tahap A: Dion (13 Desember)

1. Ingatkan Jordan, Adit, dan Adriel untuk menerima undangan repo. Cek: `gh api repos/Diyoncrz18/Recourse/collaborators --jq '.[].login'` menampilkan empat akun.
2. Kirim ke grup tim tautan issue #2, `AGENTS.md`, dan rencana ini.

### Tahap B: setiap anggota (14 Desember)

1. Terima undangan repo.
2. Tulis satu komentar di issue #2 dengan format ini:

   ```text
   Nama:
   Akun GitHub:
   Jam kerja per minggu sampai 3 Januari:
   Tanggal tidak bisa bekerja (ujian, perjalanan, libur):
   Bagian yang paling nyaman (hanya informasi, bukan pembagian):
   ```

3. Clone repo dan jalankan `npm install`. Isi `.env.local` setelah #6 membuat proyek Supabase dan Vercel. Nilainya dibagikan ketua lewat kanal privat, tidak lewat issue atau commit.

### Tahap C: agen AI, setelah empat komentar lengkap

1. Tulis keputusan di indeks bagian 5 nomor 3 dan di `01-keputusan-teknis.md` bagian 11 nomor 2: empat anggota, ketua Dion, semua bisa TypeScript, model ambil sendiri, dan total jam per minggu.
2. Tulis bagian 3 rencana ini ke `docs/2026-12-13-rencana-issue-github.md` bagian 3.
3. Ubah langkah 3 `AGENTS.md`: agen mengusulkan issue siap bernomor terkecil sesuai definisi bagian 3, lalu meng-assign user hanya setelah user setuju.
4. Ubah aturan tinjauan PR `inti` di `05` bagian 14 dan baris pembagian peran di `kerangka-proposal.md`, sesuai bagian 2.
5. Ganti "Selesai bila" di badan issue #2 dengan bagian 6 rencana ini, setelah Dion setuju.
6. Tulis catatan #2 di `docs/progres-pengerjaan.md` dan satu baris di `docs/lomba/catatan-pemakaian-ai.md`.
7. Commit di cabang `issue-2-susunan-tim`, lalu buka PR ke `development`, hanya bila Dion memintanya. Setelah PR di-merge, tutup #2 dengan komentar yang meringkas keputusan.

## 6. Selesai bila

- [ ] Empat akun tercantum sebagai kolaborator repo (undangan terkirim, menunggu diterima anggota)
- [x] Data anggota: diganti keputusan ketua bahwa jam kerja fleksibel
- [x] Susunan tim, jam kerja, dan aturan mengambil issue tertulis di indeks bagian 5 dan rencana issue bagian 3
- [x] `AGENTS.md` langkah 3 memakai definisi issue siap dan aturan assign
- [x] Pemakaian AI dicatat di `catatan-pemakaian-ai.md`
- [x] Catatan #2 ada di `progres-pengerjaan.md`
- [x] Issue #2 ditutup dengan komentar yang meringkas keputusan

## 7. Risiko

- **Jam kerja fleksibel** berarti tidak ada angka jam untuk menghitung kapasitas. Garis potong diputuskan dari posisi M1 pada 17 Desember saja (rencana issue bagian 8).
- **Issue diambil terlalu awal** karena kolom "Butuh" yang belum lengkap (temuan 1). Penahannya adalah butir 1 di bagian 3 sampai #54 selesai.
- **Assign menumpuk di satu orang.** Butir 3 di bagian 3 membatasi satu issue kode per orang.
- **Undangan belum diterima** membuat anggota tidak bisa assign, push, atau membuka PR. Ini yang pertama dicek di tahap A.
