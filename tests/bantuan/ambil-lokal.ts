// Uji melewati Request, otentikasi dan validasi Route Handler tanpa membuka porta jaringan.
type Pintu = [string, RegExp, (req: Request, nilai: string) => Promise<Response>];
const id = (nilai: string) => ({ params: Promise.resolve({ id: nilai }) });
const nomor = (nilai: string) => ({ params: Promise.resolve({ nomor: nilai }) });

const pintu: Pintu[] = [
  ['GET', /^\/jam$/, async (r) => (await import('@/app/sim/api/v1/jam/route')).GET(r)],
  ['GET', /^\/pesanan$/, async (r) => (await import('@/app/sim/api/v1/pesanan/route')).GET(r)],
  ['GET', /^\/pesanan\/([^/]+)$/, async (r, n) =>
    (await import('@/app/sim/api/v1/pesanan/[nomor]/route')).GET(r, nomor(n))],
  ['GET', /^\/pesanan\/([^/]+)\/pelacakan$/, async (r, n) =>
    (await import('@/app/sim/api/v1/pesanan/[nomor]/pelacakan/route')).GET(r, nomor(n))],
  ['GET', /^\/pencairan$/, async (r) => (await import('@/app/sim/api/v1/pencairan/route')).GET(r)],
  ['POST', /^\/klaim$/, async (r) => (await import('@/app/sim/api/v1/klaim/route')).POST(r)],
  ['GET', /^\/klaim\/([^/]+)$/, async (r, k) =>
    (await import('@/app/sim/api/v1/klaim/[id]/route')).GET(r, id(k))],
  ['POST', /^\/klaim\/([^/]+)\/pembatalan$/, async (r, k) =>
    (await import('@/app/sim/api/v1/klaim/[id]/pembatalan/route')).POST(r, id(k))],
  ['POST', /^\/klaim\/([^/]+)\/penerimaan$/, async (r, k) =>
    (await import('@/app/sim/api/v1/klaim/[id]/penerimaan/route')).POST(r, id(k))],
  ['POST', /^\/klaim\/([^/]+)\/banding$/, async (r, k) =>
    (await import('@/app/sim/api/v1/klaim/[id]/banding/route')).POST(r, id(k))],
  ['POST', /^\/toko$/, async (r) => (await import('@/app/sim/api/v1/toko/route')).POST(r)],
  ['POST', /^\/toko\/([^/]+)\/reset$/, async (r, t) =>
    (await import('@/app/sim/api/v1/toko/[id]/reset/route')).POST(r, id(t))],
  ['DELETE', /^\/toko\/([^/]+)$/, async (r, t) =>
    (await import('@/app/sim/api/v1/toko/[id]/route')).DELETE(r, id(t))],
];

export const ambilLokal: typeof fetch = async (masukan, opsi) => {
  const req = new Request(masukan, opsi);
  const jalur = new URL(req.url).pathname;
  const awal = '/sim/api/v1';
  if (jalur.startsWith(awal)) {
    for (const [metode, pola, jalankan] of pintu) {
      const cocok = pola.exec(jalur.slice(awal.length));
      if (req.method === metode && cocok) return jalankan(req, decodeURIComponent(cocok[1] ?? ''));
    }
  }
  return new Response(null, { status: 404 });
};
