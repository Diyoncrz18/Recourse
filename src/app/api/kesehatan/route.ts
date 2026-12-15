import { sql } from 'drizzle-orm';
import { jawabJson } from '@/bersama/galat';
import { db } from '@/db/klien';

// 03-kontrak-api.md bagian A.8. Tidak memanggil LLM.
export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return jawabJson({ ok: true, db: true });
  } catch (e) {
    console.error(e);
    return jawabJson({ ok: false, db: false }, 503);
  }
}
