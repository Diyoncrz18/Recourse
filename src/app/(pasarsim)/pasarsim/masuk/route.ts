import { cookies } from 'next/headers';
import { jawabGalat } from '@/bersama/galat';
import { db } from '@/db/klien';
import { KUKI_PANEL, tokoDariToken } from '@/sim/otentikasi';

// 03-kontrak-api.md bagian C.1. Pengalihan membuat token tidak tertinggal di bilah alamat.
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get('token') ?? '';
    if (await tokoDariToken(db, token)) {
      (await cookies()).set(KUKI_PANEL, token, {
        httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/',
      });
    }
    return Response.redirect(new URL('/pasarsim', url), 307);
  } catch (e) {
    return jawabGalat(e);
  }
}
