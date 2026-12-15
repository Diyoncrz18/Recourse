import { eq } from 'drizzle-orm';
import { expect, test } from 'vitest';
import { aturanKlaim, bukti, kasus, langkah, run, toko } from '@/db/skema';
import { dbUji, tokoUji } from '../bantuan/db';

const kasusBaru = (toko_id: string) => ({
  toko_id, jenis: 'paket_hilang' as const, kunci_sumber: 'paket_hilang:A1128', nomor_pesanan: ['A1128'],
  jasa_kirim: 'jnt', nilai_klaim: 120000, status: 'terbuka' as const,
  waktu_acuan: new Date('2026-11-26T09:00:00+07:00'), dibuka_pada: new Date('2026-12-01T09:00:00+07:00'),
});

test('kunci_sumber unik per toko', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  await db.insert(kasus).values(kasusBaru(t.id));
  await expect(db.insert(kasus).values(kasusBaru(t.id))).rejects.toThrow();
});

test('satu kasus paling banyak punya satu run yang hidup', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  const [k] = await db.insert(kasus).values(kasusBaru(t.id)).returning();
  const r = { kasus_id: k.id, toko_id: t.id, model: 'm' };
  await db.insert(run).values({ ...r, status: 'gagal' });
  await db.insert(run).values({ ...r, status: 'berjalan' });
  await expect(db.insert(run).values({ ...r, status: 'menunggu_manusia' })).rejects.toThrow();
});

test('satu pemanggilan tidak bisa dijawab dua kali', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  const [k] = await db.insert(kasus).values(kasusBaru(t.id)).returning();
  const [r] = await db.insert(run).values({ kasus_id: k.id, toko_id: t.id, model: 'm', status: 'berjalan' }).returning();
  const jawab = (nomor: number) => ({ run_id: r.id, nomor, jenis: 'hasil_alat' as const, giliran: 1, indeks_panggilan: 0 });
  await db.insert(langkah).values(jawab(1));
  await expect(db.insert(langkah).values(jawab(2))).rejects.toThrow();
});

test('bukti harus punya tepat satu dari isi dan aset_statis', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  const dasar = { toko_id: t.id, nomor_pesanan: 'A1128', jenis: 'foto_paket' as const, nama_berkas: 'a.jpg',
                  tipe_mime: 'image/jpeg', ukuran_byte: 3, sumber: 'benih' as const };
  await expect(db.insert(bukti).values(dasar)).rejects.toThrow();
  await expect(db.insert(bukti).values({ ...dasar, aset_statis: '/contoh/paket-1.jpg', isi: new Uint8Array([1]) })).rejects.toThrow();
  await db.insert(bukti).values({ ...dasar, aset_statis: '/contoh/paket-1.jpg' });
});

test('ambang macet harus lebih kecil daripada tenggat', async () => {
  const db = await dbUji();
  const baris = { jasa_kirim: 'uji', jenis: 'paket_hilang' as const, tenggat_hari: 3, ambang_macet_hari: 3,
                  sumber: 'uji', label_sumber: 'asumsi' };
  await expect(db.insert(aturanKlaim).values(baris)).rejects.toThrow();
});

test('menghapus toko menghapus kasusnya', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  await db.insert(kasus).values(kasusBaru(t.id));
  await db.delete(toko).where(eq(toko.id, t.id));
  expect(await db.select().from(kasus)).toHaveLength(0);
});
