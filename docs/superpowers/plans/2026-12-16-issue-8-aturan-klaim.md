# Rencana Eksekusi Issue #8: Aturan Klaim

- Issue: https://github.com/Diyoncrz18/Recourse/issues/8 (milestone M1, label `jenis:kode`, `jalur:simulator-data`, `inti`)
- Task induk: [rencana fase 1, Task 3](2026-12-09-recourse-fase-1-fondasi-dan-pasarsim.md#task-3-aturan-klaim-inti)
- Angka: [`02-model-data.md` bagian 6.1](../../recourse/02-model-data.md). Kolom dan pencarian aturan: bagian 3.2 berkas yang sama
- Disusun: 16 Desember 2026, dengan bantuan AI
- Pelaksana: sub session `issue-8`, bersama Dion yang akan meng-commit

Task 3 sudah berisi berkas, tanda tangan fungsi, dan sebagian besar uji. Rencana ini tidak menyalinnya. Isinya hanya koreksi yang ditemukan saat Task 3 dicocokkan dengan kode, teks sumber yang belum ditetapkan, urutan kerja, dan titik berhenti. Bila keduanya berbeda, bagian 3 di bawah yang dipakai, lalu Task 3 ikut diperbarui (langkah 6).

## 1. Hasil

- Enam belas baris aturan klaim tersedia sebagai konstanta (`ATURAN_BENIH`) dan sebagai isi tabel `aturan_klaim`.
- Kode lain bisa mencari aturan, menghitung tenggat, dan menghitung biaya logistik simulasi.
- Semua uji basis data otomatis punya tabel aturan yang terisi.
- `npm run benih:aturan` mengisi atau memperbarui tabel di Supabase.

#9 dan #10 menjadi siap setelah #8 ditutup.

## 2. Keadaan per 16 Desember

- **#7 masih terbuka**, padahal #8 mencantumkannya di "Butuh". Kode yang dipakai #8 (skema, `Db`, `dbUji`, `nilai.ts`) sudah ada di `development` lewat PR #61. Sisa #7 adalah PR #64 dan cek produksi, dan keduanya tidak menghalangi langkah 1 sampai 7. Ketua tim meminta #8 dikerjakan sekarang.
- **PR #64 belum digabung.** Kodenya tidak bertabrakan dengan #8. Yang sama hanya tiga dokumen: rencana fase 1, catatan progres, dan catatan AI. Bila PR #64 digabung lebih dulu, gabungkan `development` ke cabang #8 dan simpan catatan dari kedua sisi.
- **Catatan di badan issue sudah basi.** #3 sudah dijawab: AI boleh ikut menulis kode `inti`, asal dideklarasikan dan yang meng-commit bisa menjelaskan tiap barisnya (`catatan-pemakaian-ai.md` bagian 2).
- **Tabel di Supabase** menurut catatan PR #64 sudah dimigrasi pada 15 Desember. Ini belum dicek ulang.

## 3. Koreksi terhadap Task 3

Nomor 1 sampai 3 sudah dicoba di salinan sementara dengan versi pustaka yang terpasang.

| No | Di Task 3 | Masalahnya | Yang dikerjakan |
|---|---|---|---|
| 1 | `label_sumber` di `AturanKlaim` bertipe union, sedangkan kolomnya di `skema.ts` bertipe `string` | `muatAturan` gagal di typecheck | Ikuti `02` bagian 1: tambah `LABEL_SUMBER` dan tipe `LabelSumber` di `src/bersama/nilai.ts`, pakai `.$type<LabelSumber>()` di `skema.ts`, dan pakai `LabelSumber` di `AturanKlaim`. Di `tests/db/skema.test.ts`, nilai `'asumsi'` perlu `as const`. Tidak ada migrasi baru |
| 2 | `benih:aturan` berisi `tsx skrip/benih-aturan.ts` | `.env.local` tidak terbaca, jadi skrip mencoba basis data di komputer sendiri dan gagal | `tsx --env-file=.env.local skrip/benih-aturan.ts`, sama seperti Task 10 |
| 3 | Bentuk skrip tidak disebut | `await` di tingkat modul ditolak `tsx`, karena `package.json` tidak memakai `"type": "module"` | Bungkus isinya dalam satu fungsi `async`. Skrip selesai sendiri sekitar 10 detik setelah mencetak hasil, saat koneksinya ditutup `pg` |
| 4 | Uji angka hanya memuat 7 dari 14 jasa kirim | Salah ketik di 7 baris lain tidak ketahuan, padahal tenggatnya menentukan uang | Uji memuat keempat belasnya (bagian 5) |
| 5 | Uji `isiAturan` hanya menghitung jumlah baris | Upsert yang melewati baris lama tetap lulus, sehingga angka baru tidak pernah masuk ke Supabase | Uji mengubah satu baris, lalu memeriksa isinya pulih (bagian 5) |
| 6 | Letak `src/db/aturan.ts` | `01` bagian 5 tidak mendaftarkannya (temuan tinjauan 22) | Tetap di `src/db/`, karena dibaca kedua sisi dan sisi PasarSim tidak boleh mengimpor `src/layanan/`. Tambahkan ke daftar di `01` |
| 7 | `TARIF_LOGISTIK` tanpa label | Tiga tarif tengah adalah angka buatan (temuan tinjauan 63) | Satu baris komentar `[asumsi]` di konstanta itu |
| 8 | Rencana fase 2 Task 4 mengharapkan `label_sumber: 'resmi'` untuk `jnt` | `02` bagian 6.1 memberi `jnt` label `asumsi` | Ganti di uji rencana fase 2 itu |

Temuan 22 dan 63 tetap dicatat di #54 sebagai sudah dijawab oleh #8.

## 4. Isi yang belum ditetapkan dokumen

**Teks sumber.** Semua nilai lain di `ATURAN_BENIH` disalin dari `02` bagian 6.1.

| Baris | `sumber` | `url_sumber` | `dicek_pada` |
|---|---|---|---|
| 12 baris `paket_hilang` berlabel `resmi` | `Pusat Edukasi Penjual Shopee, Aturan & Prosedur Klaim Barang Rusak/Hilang, 15 Desember 2026` | `https://seller.shopee.co.id/edu/article/17986` | `2026-12-16` |
| `jnt`, `ninja` | `Shopee, cara ganti rugi paket rusak atau hilang, 2023 (diperbarui 2024)` | `https://shopee.co.id/inspirasi-shopee/cara-ganti-rugi-jasa-ekspedisi-yang-didukung-shopee-jika-paket-rusak-atau-hilang/` | `null` |
| `*` `retur` | `Seller Center TikTok Shop by Tokopedia, Pengembalian Barang dan Pengembalian Dana, 10 Desember 2026` | `https://seller-id.tokopedia.com/university/essay?knowledge_id=1683292773779217` | `2026-12-14` |
| `*` `selisih_berat` | `Asumsi tim, 2026` | `null` | `null` |

Keempat belas baris `paket_hilang` menambahkan `; batas asuransi dari Tentang Asuransi Pengiriman Shopee, 14 Desember 2026` di belakang `sumber`, karena `plafon_dengan_asuransi` berasal dari halaman lain (https://seller.shopee.co.id/edu/article/17345).

**Perilaku fungsi:**

- `cariAturan`: baris jasa kirim yang persis selalu menang atas baris `*`, apa pun urutan daftarnya (`02` bagian 3.2).
- `tenggatKlaim`: memakai `tenggat_hari_berasuransi` hanya bila pesanan berasuransi **dan** kolomnya terisi. Selain itu memakai `tenggat_hari`.
- `TARIF_LOGISTIK`: baris terakhir memakai `sampai_gram: Infinity`. Bila tidak ada baris yang cocok, misalnya beratnya `NaN`, `biayaLogistik` melempar galat. Tanda `!` hanya boleh di uji (`05` bagian 5).
- `isiAturan`: satu kueri `insert` dengan `onConflictDoUpdate` pada `(jasa_kirim, jenis)`. Semua kolom selain kunci dan `id` diperbarui dari `excluded`.
- `muatAturan`: mengembalikan semua kolom kecuali `id`, misalnya dengan `findMany({ columns: { id: false } })`.
- `src/db/aturan.ts` tidak mengimpor `@/db/klien`. `dbUji` memakainya, sedangkan beberapa uji mengganti `@/db/klien` dengan `dbUji`.
- `skrip/benih-aturan.ts`: memakai `db` dari `@/db/klien`, memanggil `isiAturan`, lalu mencetak `<jumlah> baris aturan` dari hasil `muatAturan`.

## 5. Uji tambahan

Ditulis di `tests/bersama/aturan.test.ts` bersama uji Task 3. Impor tambahan: `eq` dari `drizzle-orm`, `JASA_KIRIM` dari `@/bersama/nilai`, dan `aturanKlaim` dari `@/db/skema`.

Daftar `test.each` untuk tenggat dan ambang diganti dengan daftar lengkap:

```ts
test.each([
  ['bluebird', 3, 1], ['grab_sameday', 3, 1], ['gosend', 7, 3], ['jnt', 7, 3], ['sicepat', 14, 3],
  ['anteraja', 14, 3], ['ninja', 14, 5], ['spx', 15, 3], ['jnt_cargo', 15, 3], ['indopaket', 15, 5],
  ['id_express', 15, 5], ['sentral_cargo', 15, 5], ['jne', 14, 5], ['pos_aja', 90, 7],
])('tenggat dan ambang %s', (jasa, tenggat, ambang) => {
  const a = cariAturan(ATURAN_BENIH, jasa, 'paket_hilang')!;
  expect([a.tenggat_hari, a.ambang_macet_hari]).toEqual([tenggat, ambang]);
});
```

Uji baru:

```ts
test('setiap jasa kirim punya tepat satu baris paket hilang', () => {
  const hilang = ATURAN_BENIH.filter((a) => a.jenis === 'paket_hilang').map((a) => a.jasa_kirim);
  expect(hilang.sort()).toEqual([...JASA_KIRIM].sort());
});

test('baris resmi punya URL dan tanggal cek, baris asumsi tidak bertanggal', () => {
  for (const a of ATURAN_BENIH) {
    const resmi = a.label_sumber === 'resmi';
    const dicek = a.jenis === 'retur' ? '2026-12-14' : '2026-12-16';
    expect(a.dicek_pada, a.jasa_kirim).toBe(resmi ? dicek : null);
    if (resmi) expect(a.url_sumber, a.jasa_kirim).toMatch(/^https:\/\/seller(-id)?\./);
  }
});

test('baris jasa kirim yang persis menang atas baris bintang', () => {
  const umum = cariAturan(ATURAN_BENIH, '*', 'retur')!;
  const khusus = { ...umum, jasa_kirim: 'jnt', tenggat_hari: 5 };
  expect(cariAturan([umum, khusus], 'jnt', 'retur')).toBe(khusus);
});

test('pesanan berasuransi tanpa tenggat khusus memakai tenggat biasa', () => {
  const acuan = new Date('2026-11-26T09:00:00+07:00');
  const jnt = cariAturan(ATURAN_BENIH, 'jnt', 'paket_hilang')!;
  expect(tenggatKlaim(jnt, acuan, true)).toEqual(new Date('2026-12-03T09:00:00+07:00'));
});
```

Uji `'isiAturan boleh dijalankan berulang'` diganti dengan:

```ts
test('isiAturan boleh dijalankan berulang dan memulihkan baris yang berubah', async () => {
  const db = await dbUji();
  await isiAturan(db);
  await db.update(aturanKlaim).set({ tenggat_hari: 99, dicek_pada: null }).where(eq(aturanKlaim.jasa_kirim, 'spx'));
  await isiAturan(db);
  const isi = await muatAturan(db);
  expect(isi).toHaveLength(16);
  expect(isi).toEqual(expect.arrayContaining(ATURAN_BENIH));
});
```

## 6. Langkah

Cabang kerja dibuat dari `development` terbaru. Nama yang diminta dokumen adalah `issue-8-aturan-klaim`.

- [x] **Langkah 1: siapkan cabang.** Jalankan `npm ci`, lalu `npm test`. Diharapkan 17 uji lulus sebelum ada perubahan.
- [x] **Langkah 2: tulis uji** dari Task 3 dan bagian 5. Run: `npx vitest run tests/bersama/aturan.test.ts`. Diharapkan gagal karena modul belum ada.
- [x] **Langkah 3: tulis kode.** Urutannya `nilai.ts`, `skema.ts`, `aturan.ts`, `aturan-benih.ts`, `src/db/aturan.ts`, lalu `skrip/benih-aturan.ts` dan skrip npm `benih:aturan`.
- [x] **Langkah 4: panggil `isiAturan` di `dbUji`** setelah migrasi. Jalankan lagi uji langkah 2 sampai lulus.
- [x] **Langkah 5: periksa semuanya.**
  - `npm test`, `npm run typecheck`, `npm run lint`, dan `npm run build` bersih.
  - `npm run db:buat` mencetak "No schema changes", dan folder `drizzle/` tidak berubah.
  - Cocokkan ke-16 baris `ATURAN_BENIH` dengan `02` bagian 6.1 satu per satu.
  - Bila uji basis data gagal karena batas 5 detik, jalankan ulang dengan `npx vitest run --testTimeout=20000`. Perbaikan tetapnya ada di PR #64, jadi `vitest.config.ts` tidak diubah di sini.
- [x] **Langkah 6: perbarui dokumen.**
  - Rencana fase 1 Task 3: daftar berkas, tipe, uji, isi skrip npm, dan centang langkah yang selesai.
  - Rencana fase 2 Task 4: koreksi nomor 8.
  - `02` bagian 2: baris `LABEL_SUMBER`. `02` bagian 3.2: kolom `label_sumber` merujuk ke sana.
  - `01` bagian 5: `aturan.ts` di daftar isi `src/db/`.
  - `catatan-pemakaian-ai.md` bagian 4: satu baris. Sebutkan bahwa kode `inti` ikut ditulis AI.
  - `progres-pengerjaan.md`: catatan #8 di bagian 3, dan bagian 1 ditulis ulang. Issue siap dihitung ulang dari kolom "Butuh".
- [x] **Langkah 7: jelaskan ke Dion.** Uraikan tiap berkas baru secara singkat, dengan urutan yang enak dibaca, supaya Dion bisa menjelaskan tiap barisnya kepada juri. Sertakan 3 sampai 5 pertanyaan yang mungkin diajukan juri.

**Berhenti di sini.** Commit, push, dan PR menunggu persetujuan Dion (`AGENTS.md`, Batas tindakan).

- [x] **Langkah 8: commit dan PR**, setelah Dion setuju. Pesan commit: `feat(bersama): tabel aturan klaim bersumber dan fungsi tenggat`. Ruang `aturan` di Task 3 tidak ada di daftar ruang `05` bagian 14. PR menuju `development`, memuat `Closes #8`, dan dibaca minimal satu anggota lain.
- [x] **Langkah 9: isi tabel di Supabase**, setelah PR digabung. Dijalankan Dion dari folder utama yang punya `.env.local`, atau oleh AI bila Dion menyetujuinya secara khusus: `npm run benih:aturan`. Diharapkan tercetak "16 baris aturan".
- [x] **Langkah 10: tutup #8** dengan `gh issue close 8`, setelah langkah 9 berhasil dan Dion setuju.

## 7. Batas pekerjaan

- Rumus ganti rugi (`gantiRugiPaketHilang`) dan `src/inti/kalkulator.ts` adalah milik #9.
- Pesanan, pencairan, dan skenario simulasi adalah milik #10.
- Baris `selisih_berat` tetap diisi karena ada di `02` bagian 6.1, tetapi tidak ada kode yang membacanya (#22).
- `klien.ts` dan `vitest.config.ts` adalah milik PR #64.
- Isi `.env.local` tidak dibaca, disalin, atau dicetak.

## 8. Selesai bila

- [x] Semua butir "Selesai bila" di issue #8 tercentang, termasuk tabel di Supabase.
- [ ] Definisi selesai di `05` bagian 15 terpenuhi.
- [ ] Dion bisa menjelaskan tiap baris tanpa membuka catatan.
