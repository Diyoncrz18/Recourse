import { eq } from 'drizzle-orm';
import { bangunPengantar } from '@/agen/prompt';
import type { HasilSinkron, LangkahSelesai } from '@/bersama/kabar-periksa';
import { muatAturan } from '@/db/aturan';
import { toko } from '@/db/skema';
import type { BarisKasus, Db } from '@/db/tipe';
import { deteksiPaketHilang } from '@/inti/detektor';
import { sudahLewat } from '@/inti/kalkulator';
import { modelUtama } from '@/layanan/lingkungan';
import type { Lingkungan } from '@/layanan/lingkungan';
import { daftarKasus, simpanTemuan, ubahStatusKasus } from '@/layanan/repo-kasus';
import { akhiriRun, buatRun, runHidup } from '@/layanan/repo-run';

async function hanguskan(db: Db, k: BarisKasus, waktuSim: Date): Promise<boolean> {
  if (!await ubahStatusKasus(db, k.id, ['terbuka'], 'hangus', { ditutup_pada: waktuSim })) return false;
  const r = await runHidup(db, k.id);
  if (r) await akhiriRun(db, r.id, 'selesai', 'TENGGAT_LEWAT', 'Tenggat klaim sudah lewat. Kasus ditutup sebagai hangus.');
  return true;
}

// 04-spesifikasi-agen.md bagian 12, langkah 1 sampai 4 dan 6 untuk paket hilang.
export async function sinkronkanToko(
  l: Lingkungan, tokoId: string, kabari: (k: LangkahSelesai) => void = () => {},
): Promise<HasilSinkron> {
  const [waktuSim, pesanan, pencairan, aturan, lama, [pemilik]] = await Promise.all([
    l.pasar.jam(), l.pasar.daftarPesanan(), l.pasar.pencairan(), muatAturan(l.db), daftarKasus(l.db, tokoId),
    l.db.select({ nama: toko.nama }).from(toko).where(eq(toko.id, tokoId)),
  ]);
  kabari({ langkah: 'ambil_data', pesanan: pesanan.length, pencairan: pencairan.length });

  const dikenal = new Set(lama.map((k) => k.kunci_sumber));
  const hilang = deteksiPaketHilang(pesanan, pencairan, aturan, waktuSim);
  const temuan = hilang.filter((t) => !dikenal.has(t.kunci_sumber));
  kabari({ langkah: 'cari_paket', ditemukan: hilang.length, baru: temuan.length });
  const terlambat = lama.filter((k) => k.status === 'terbuka' && sudahLewat(k.tenggat, waktuSim));
  kabari({ langkah: 'cek_tenggat', lewat: terlambat.length });

  const hasil = await l.db.transaction(async (tx) => {
    let kasus_baru = 0;
    for (const t of temuan) {
      const k = await simpanTemuan(tx, tokoId, t, waktuSim);
      if (!k) continue;
      kasus_baru += 1;
      if (k.status === 'terbuka') await buatRun(tx, k, modelUtama(), bangunPengantar(k, pemilik.nama, waktuSim));
    }
    let kasus_berubah = 0;
    for (const k of terlambat) if (await hanguskan(tx, k, waktuSim)) kasus_berubah += 1;
    return { waktu_sim: waktuSim.toISOString(), kasus_baru, kasus_berubah };
  });
  kabari({ langkah: 'simpan', ...hasil });
  return hasil;
}
