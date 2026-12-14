import { jawabJson } from '@/bersama/galat';

// TODO(#7): tambahkan pemeriksaan basis data sesuai 03-kontrak-api.md bagian A.8.
export async function GET() {
  return jawabJson({ ok: true });
}
