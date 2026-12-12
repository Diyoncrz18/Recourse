# Recourse

AI Recovery Agent for Marketplace Sellers. Agen yang mengejar dana seller marketplace sampai kembali, dalam batas yang ditulis sendiri oleh pemiliknya.

Karya untuk Tech League 2026, cabang Software Development (GDG on Campus IPB).

> Proyek ini **sedang dibangun**. README lengkap (9 bagian sesuai guidebook) menyusul sebelum pengumpulan.

## Menjalankan di lokal

Butuh Node.js 22.12 atau lebih baru.

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya
npm run dev
```

Buka http://localhost:3000.

## Perintah

| Perintah | Guna |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm run lint` | ESLint |
| `npm run typecheck` | Pemeriksaan tipe TypeScript |
| `npm test` | Uji Vitest |
