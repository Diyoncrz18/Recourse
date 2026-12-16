// Mengisi atau memperbarui tabel aturan_klaim di basis data DATABASE_URL. Aman dijalankan berulang.
import { db } from '@/db/klien';
import { isiAturan, muatAturan } from '@/db/aturan';

// Dibungkus fungsi karena tsx menolak await di tingkat modul selama package.json tidak memakai "type": "module".
async function utama() {
  await isiAturan(db);
  const aturan = await muatAturan(db);
  console.log(`${aturan.length} baris aturan`);
}

utama();
