# Hasil Uji Model

Hasil `skrip/uji-model.ts` terhadap model Gemini sungguhan, dan catatan perilaku model saat aplikasi berjalan. Percobaannya dijelaskan di `04-spesifikasi-agen.md` bagian 15 dan rencana fase 1 Task 10.

**Status: foto asli belum diuji.** Percobaan 2 memakai gambar label karangan yang dibuat dengan kode, bukan foto paket `public/contoh/paket-1.jpg`. Issue #15 tetap terbuka sampai foto itu ada dan diuji.

## 1. Pilihan

| Peran | Model | Alasan |
|---|---|---|
| Utama (`LLM_MODEL`) | `gemini-3.5-flash-lite` | Paling sering lulus di ketiga percobaan wajib, dan jawabannya cepat |
| Cadangan (`LLM_MODEL_CADANGAN`) | `gemini-3.1-flash-lite` | Lancar melanjutkan riwayat model utama, dan harganya paling murah. Google menghentikannya paling cepat 7 Mei 2027 |

Ini usulan dari hasil uji. Keputusan tim, termasuk saldo berbayar, ada di #16.

**Syarat "5 dari 5 di percobaan 1 sampai 3" tidak dipenuhi model mana pun dalam satu putaran.** Untuk model utama, lima dari enam kegagalannya adalah `503` dari server Google, dan satu lagi salah hitung batas mandat (bagian 3). Keduanya ditangani di kode, bukan dengan mengganti model.

## 2. Hasil, 25 dan 26 Desember 2026

Alamatnya `https://generativelanguage.googleapis.com/v1beta/openai`, paket gratis, dengan klien yang sama dengan aplikasi (`src/agen/model.ts`). Tiap percobaan diulang lima kali per putaran, dengan jarak 4,5 sampai 6,5 detik antarpanggilan per model. Model utama ikut di ketiga putaran.

| Percobaan | `3.5-flash-lite` | `3.1-flash-lite` | `4-hydrogen` | `3.8-flash` |
|---|---|---|---|---|
| 1. Pemanggilan fungsi, dua giliran | 13 dari 15 | 4 dari 5 | 2 dari 5 | 0 dari 5 |
| 2. Gambar dan keluaran terstruktur | 14 dari 15 | 4 dari 5 | 4 dari 5 | 1 dari 5 |
| 3. Kalimat mandat nomor 1 | 12 dari 15 | 0 dari 5 | 2 dari 5 | 1 dari 5 |
| 4. Melanjutkan riwayat model lain | 10 dari 10 | 5 dari 5 | 2 dari 5 | 0 dari 5 |

- `gemini-3.1-flash-lite` gagal di percobaan 3 karena jawabannya salah. Dua kegagalan lainnya adalah batas waktu 45 detik.
- Semua kegagalan `gemini-4-hydrogen` adalah batas waktu 45 detik. `gemini-3.8-flash` gagal karena batas waktu dan `503`. Keduanya tidak dipakai.
- Pemanggilan alat, deklarasi alat dari `z.toJSONSchema`, gambar, dan `response_format` diterima Gemini. Riwayat bisa pindah model tanpa diubah.

Panggilan yang dijawab, dengan rata-rata token:

| Model | Jenis | Panggilan | Token masuk | Token keluar | Token pikiran | Median | Terlama |
|---|---|---|---|---|---|---|---|
| `gemini-3.5-flash-lite` | giliran | 36 | 232 | 38 | 0 | 1,3 detik | 5,0 detik |
| `gemini-3.5-flash-lite` | terstruktur | 27 | 843 | 62 | 0 | 1,8 detik | 5,4 detik |
| `gemini-3.1-flash-lite` | giliran | 13 | 246 | 48 | 0 | 1,5 detik | 8,9 detik |
| `gemini-3.1-flash-lite` | terstruktur | 9 | 791 | 72 | 0 | 2,0 detik | 9,0 detik |
| `gemini-4-hydrogen` | giliran | 6 | 332 | 42 | 74 | 2,4 detik | 33,5 detik |
| `gemini-4-hydrogen` | terstruktur | 6 | 1.343 | 69 | 233 | 7,1 detik | 37,5 detik |

Token pikiran dihitung dari `total_tokens` dikurangi token masuk dan keluar, karena Google tidak memasukkannya ke `completion_tokens`.

## 3. Temuan yang harus ditangani kode

**Server sering padat (#21 dan #23).** Dari 68 panggilan ke model utama, 5 ditolak `503`, kira-kira 7%. Dengan 10 giliran per kasus, kira-kira separuh run akan terkena sedikitnya sekali. Klien sudah menandainya `bisaDicobaLagi`, jadi loop agen harus mencoba lagi sebelum menyerah atau pindah ke cadangan. Angka ini dari paket gratis, dan paket berbayar belum diuji.

**Batas mandat salah hitung (#37).** Untuk "di bawah 150 ribu", model kadang menjawab `nilai_maks: 149000`, bukan 149999. Dengan instruksi lengkap di `04` bagian 8.3 pun itu terjadi 2 dari 10 kali. Percobaan lanjutan memakai bentuk lain: model menyalin angka yang ditulis pemilik dan menandai apakah batasnya termasuk, lalu kode yang menambah atau mengurangi satu rupiah.

| Bentuk | `gemini-3.5-flash-lite` | `gemini-3.1-flash-lite` |
|---|---|---|
| Model yang menghitung, instruksi dipendekkan (kalimat 1) | 7 dari 10 | 0 dari 5 |
| Model yang menghitung, instruksi lengkap (kalimat 1) | 8 dari 10 | tidak diuji |
| Kode yang menghitung (kalimat 1, 2, dan 3) | 17 dari 17 | 8 dari 8 |

Hanya jawaban yang sampai yang dihitung. Empat panggilan lain di baris terakhir ditolak `503`. Saran untuk #37: pakai bentuk ketiga.

## 4. Perkiraan biaya per kasus

Hitungannya 10 giliran ditambah satu panggilan terstruktur, dengan rata-rata token di atas dan harga paket berbayar per satu juta token.

| Model | Masuk | Keluar | Per kasus |
|---|---|---|---|
| `gemini-3.5-flash-lite` | US$0,30 | US$2,50 | US$0,0021 |
| `gemini-3.1-flash-lite` | US$0,25 | US$1,50 | US$0,0016 |

**Ini batas bawah.** Prompt dan riwayat di uji ini jauh lebih pendek daripada agen sungguhan. Sampai diukur ulang di #21, pakai perkiraan rancangan bagian 10 untuk merencanakan saldo: US$10 untuk kira-kira 300 sampai 400 kasus.

Harga dibaca dari https://ai.google.dev/gemini-api/docs/pricing pada 25 dan 26 Desember 2026, dan jadwal penghentian model dari https://ai.google.dev/gemini-api/docs/deprecations pada 26 Desember 2026.
