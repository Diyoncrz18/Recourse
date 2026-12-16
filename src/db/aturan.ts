// Dibaca kedua sisi, jadi letaknya di src/db/. Klien diterima sebagai parameter karena dbUji ikut memakai berkas ini.
import { getTableColumns, sql } from 'drizzle-orm';
import type { AturanKlaim } from '@/bersama/aturan';
import { ATURAN_BENIH } from '@/bersama/aturan-benih';
import { aturanKlaim } from '@/db/skema';
import type { Db } from '@/db/tipe';

const TIDAK_DIPERBARUI = ['id', 'jasa_kirim', 'jenis'];

// excluded adalah nama PostgreSQL untuk baris yang gagal disisipkan karena kuncinya sudah ada.
const nilaiBaru = Object.fromEntries(
  Object.keys(getTableColumns(aturanKlaim))
    .filter((kolom) => !TIDAK_DIPERBARUI.includes(kolom))
    .map((kolom) => [kolom, sql`excluded.${sql.identifier(kolom)}`]),
);

export async function isiAturan(db: Db): Promise<void> {
  await db.insert(aturanKlaim).values(ATURAN_BENIH)
    .onConflictDoUpdate({ target: [aturanKlaim.jasa_kirim, aturanKlaim.jenis], set: nilaiBaru });
}

export function muatAturan(db: Db): Promise<AturanKlaim[]> {
  return db.query.aturanKlaim.findMany({ columns: { id: false } });
}
