Closes #

## Isi

## Cara menguji

Perintah yang dijalankan beserta hasilnya.

## Beda dari rencana

## Yang belum dicek

## Definisi selesai

- [ ] Semua butir "Selesai bila" di issue tercentang, kecuali yang baru bisa dicek sesudah merge. Butir itu ditulis di "Yang belum dicek", dan issue tetap terbuka sampai butir itu lulus
- [ ] Langkah task di rencana fase tercentang, dengan pengecualian yang sama. Bila berbeda dari rencana, rencananya diperbarui dengan alasan
- [ ] Uji baru pernah gagal sebelum kodenya ditulis, dan sekarang lulus
- [ ] `npm test`, `npm run typecheck`, `npm run lint`, dan `npm run build` bersih
- [ ] Dokumen `02`, `03`, atau `04` ikut diperbarui bila perilaku yang dijelaskannya berubah
- [ ] Tidak ada rahasia, data pribadi, `console.log` sisa, atau kode yang tidak dipakai
- [ ] Pemakaian AI hari itu tercatat di `catatan-pemakaian-ai.md`
- [ ] Catatan issue ditulis di `docs/progres-pengerjaan.md` bagian 3, dan bagian 1 berkas itu ditulis ulang
- [ ] Penulis bisa menjelaskan setiap baris tanpa membuka catatan

## Untuk peninjau

- Alur sesuai task rencana dan dokumen `02`, `03`, atau `04` yang disentuh.
- Setiap fungsi baru punya uji, dan angka di uji berasal dari dokumen, bukan dari keluaran kode.
- Kueri sisi Recourse disaring `toko_id` dari sesi, dan kueri PasarSim disaring per toko.
- Tidak ada rahasia atau data pribadi.
- PR berlabel `inti`: peninjau bisa menjelaskan isinya tanpa bantuan penulis.

<!-- PR yang menambah dependensi menambah bagian "## Dependensi baru" berisi nama dan alasannya (05 bagian 11). -->
