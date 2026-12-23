// Tiga lapis tiap gambar: badan, garis, dan bagian terang. Kuncinya nama produk di KATALOG src/sim/pesanan.ts.
export const GAMBAR: Record<string, { badan: string; garis: string; terang?: string }> = {
  'Tatakan gelas rotan isi 6': {
    badan: 'M32 8a24 24 0 1 0 0 48 24 24 0 0 0 0-48z',
    garis: 'M32 16a16 16 0 1 0 0 32 16 16 0 0 0 0-32zM32 24a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
    terang: 'M32 29a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  },
  'Keranjang rotan kecil': {
    badan: 'M9 27h46l-5 29a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z',
    garis: 'M18 27a14 20 0 0 1 28 0M11 37h42M13 48h38M24 27l3 32M40 27l-3 32',
  },
  'Kotak tisu rotan': {
    badan: 'M7 31h50v24a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z',
    garis: 'M7 40h50M7 50h50M20 31v28M32 31v28M44 31v28',
    terang: 'M21 31c0-11 5-9 7-24 7 5 5 10 16 10-3 5-1 7-1 14z',
  },
  'Tas rotan bulat': {
    badan: 'M32 21a19 19 0 1 0 0 38 19 19 0 0 0 0-38z',
    garis: 'M17 29C15 0 49 0 47 29M32 29a11 11 0 1 0 0 22 11 11 0 0 0 0-22z',
    terang: 'M32 36a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  },
  'Nampan rotan': {
    badan: 'M32 15c16 0 28 7 28 17s-12 17-28 17S4 42 4 32s12-17 28-17z',
    garis: 'M20 32h24M26 27h12M26 37h12',
    terang: 'M32 22c11 0 20 4 20 10s-9 10-20 10-20-4-20-10 9-10 20-10z',
  },
  'Lampu gantung rotan': {
    badan: 'M9 45a23 28 0 0 1 46 0z',
    garis: 'M32 3v14M9 45h46M20 45c0-13 4-22 12-28M44 45c0-13-4-22-12-28M32 17v28M13 33h38',
    terang: 'M25 48a7 7 0 0 0 14 0z',
  },
  'Cermin bingkai rotan': {
    badan: 'M32 5a27 27 0 1 0 0 54 27 27 0 0 0 0-54z',
    garis: 'M32 5v9M32 50v9M5 32h9M50 32h9M13 13l6 6M45 45l6 6M51 13l-6 6M19 45l-6 6M25 35l10-10M32 39l7-7',
    terang: 'M32 14a18 18 0 1 0 0 36 18 18 0 0 0 0-36z',
  },
  'Keranjang cucian rotan': {
    badan: 'M14 17h36v38a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z',
    garis: 'M14 30h36M14 43h36M26 17v42M38 17v42M28 7c0-4 8-4 8 0',
    terang: 'M10 7h44v10H10z',
  },
  'Rak dinding rotan': {
    badan: 'M8 7h48v7H8zM8 29h48v7H8zM8 52h48v6H8z',
    garis: 'M12 14v38M52 14v38',
    terang: 'M19 18h11v11H19zM36 41h9v11h-9z',
  },
  'Kursi anak rotan': {
    badan: 'M16 10a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v24H16zM11 35h42v9H11z',
    garis: 'M16 44v15M48 44v15M24 5v29M32 5v29M40 5v29M16 19h32',
  },
};

// Hiasan: nomor pesanan dan nama produknya selalu tertulis di dekat gambar atau di label tombolnya.
export function GambarProduk({ nama, className }: { nama: string; className: string }) {
  const { badan, garis, terang } = GAMBAR[nama];
  return (
    <svg viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d={badan} className="fill-pasarsim-produk" />
      <path d={terang} className="fill-pasarsim-produk-terang" />
      <path d={garis} strokeWidth="2.4" className="stroke-pasarsim-produk-garis" />
    </svg>
  );
}
