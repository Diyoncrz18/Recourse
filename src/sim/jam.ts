// 02-model-data.md bagian 7. Webhook baru boleh dikirim pemanggil sesudah transaksi berhasil.
import { and, asc, eq, inArray, lt, or } from 'drizzle-orm';
import { HARI_MS } from '@/bersama/aturan';
import type { KejadianWebhook } from '@/bersama/tipe-pasar';
import { muatAturan } from '@/db/aturan';
import { simJam, simKlaim, simPelacakan, simPencairan, simPesanan, simRetur } from '@/db/skema';
import type { Db } from '@/db/tipe';
import { BENIH_BAWAAN, T0_BAWAAN, mulberry32, pesananAcak } from '@/sim/benih';
import type { PesananBenih } from '@/sim/benih';
import { putuskanKlaim } from '@/sim/keputusan-klaim';
import { catatPutusan, ikutJamToko, kejadian } from '@/sim/klaim';
import { pelacakanPesanan, pencairanPesanan, tambahJam } from '@/sim/pesanan';

type Pesanan = typeof simPesanan.$inferSelect;
type Pemajuan = { tx: Db; toko: string; sebelum: Date; sekarang: Date; pesanan: Pesanan[] };

async function putuskanYangMenunggu({ tx, toko, sekarang, pesanan }: Pemajuan) {
  const menunggu = await tx.select().from(simKlaim).where(and(
    eq(simKlaim.sim_toko_id, toko), or(eq(simKlaim.status, 'menunggu'), eq(simKlaim.status_banding, 'menunggu')),
  )).orderBy(asc(simKlaim.diajukan_pada), asc(simKlaim.id));
  if (!menunggu.length) return [];

  const aturan = await muatAturan(tx);
  const dibayar = await tx.select({ jenis: simPencairan.jenis, nomor_pesanan: simPencairan.nomor_pesanan })
    .from(simPencairan).where(and(eq(simPencairan.sim_toko_id, toko), eq(simPencairan.jenis, 'ganti_rugi')));
  const daftar = menunggu.map((klaim) => {
    const putusan = putuskanKlaim({ ...klaim, jenis: 'paket_hilang' }, pesanan, dibayar, aturan);
    return { klaim, putusan };
  });
  await catatPutusan({ tx, toko, sekarang, daftar });
  return menunggu.map((k) => kejadian({
    toko, sekarang, data: { id_klaim: k.id },
    jenis: k.status_banding === 'menunggu' ? 'banding.diputuskan' : 'klaim.diputuskan',
  }));
}

async function kembalikanDanaRetur({ tx, toko, sekarang, pesanan }: Pemajuan) {
  const lewat = await tx.update(simRetur).set({ status: 'diterima_otomatis' }).where(and(
    eq(simRetur.sim_toko_id, toko), eq(simRetur.status, 'menunggu'), lt(simRetur.tenggat, sekarang),
  )).returning();
  if (!lewat.length) return [];
  const harga = new Map(pesanan.map((p) => [p.nomor, p.harga_barang]));
  await tx.insert(simPencairan).values(lewat.map((r) => {
    const nilai = harga.get(r.nomor_pesanan);
    if (nilai === undefined) throw new Error('Pesanan retur tidak ditemukan: ' + r.nomor_pesanan);
    return {
      sim_toko_id: toko, nomor_pesanan: r.nomor_pesanan, jenis: 'pengembalian_dana', jumlah: -nilai,
      keterangan: 'Pengembalian dana retur', dicatat_pada: r.tenggat,
    };
  }));
  return lewat.map((r) => kejadian({ toko, sekarang, jenis: 'retur.diterima_otomatis', data: { id_retur: r.id } }));
}

async function majukanPengiriman({ tx, toko, sebelum, sekarang, pesanan }: Pemajuan) {
  const tiba: string[] = [];
  const lacak: (typeof simPelacakan.$inferInsert)[] = [];
  const cair: (typeof simPencairan.$inferInsert)[] = [];
  for (const p of pesanan) {
    if (p.status !== 'dikirim' || p.macet) continue;
    const sampai = p.estimasi_tiba <= sekarang;
    // A1142 sudah melewati estimasi di T0. Kedatangannya baru terjadi saat jam dimajukan.
    const akhir = sampai && p.estimasi_tiba > sebelum ? p.estimasi_tiba : sekarang;
    const status = sampai ? 'terkirim' : 'dikirim';
    for (const b of pelacakanPesanan({ ...p, status }, sekarang, akhir)) {
      if (b.waktu > sebelum) lacak.push({
        sim_pesanan_id: p.id, waktu: b.waktu, kode: b.kode, lokasi: b.lokasi, keterangan: b.keterangan,
      });
    }
    if (sampai) {
      tiba.push(p.id);
      for (const b of pencairanPesanan({ ...p, status }, akhir)) cair.push({ ...b, sim_toko_id: toko });
    }
  }
  if (lacak.length) await tx.insert(simPelacakan).values(lacak);
  if (tiba.length) {
    await tx.update(simPesanan).set({ status: 'terkirim' }).where(and(
      eq(simPesanan.sim_toko_id, toko), inArray(simPesanan.id, tiba),
    ));
    await tx.insert(simPencairan).values(cair);
  }
}

const hariKe = (waktu: Date) => Math.floor((waktu.getTime() - T0_BAWAAN.getTime()) / HARI_MS);

async function tambahPesanan({ tx, toko, sebelum, sekarang, pesanan }: Pemajuan) {
  const terakhir = pesanan.reduce((n, p) => Math.max(n, Number(p.nomor.slice(1))), 1000);
  const baru: PesananBenih[] = [];
  // Satu lompatan tiga hari dan tiga lompatan sehari menghasilkan pesanan yang sama.
  for (let hari = hariKe(sebelum) + 1; hari <= hariKe(sekarang); hari++) {
    const acak = mulberry32(BENIH_BAWAAN + hari);
    const dibuat = tambahJam(T0_BAWAAN, hari * 24 - 4);
    for (let i = 0; i < 3; i++) {
      baru.push(pesananAcak(acak, 'A' + (terakhir + baru.length + 1), dibuat, sekarang));
    }
  }
  if (!baru.length) return;
  const hasil = await tx.insert(simPesanan).values(baru.map((p) => ({ ...p, sim_toko_id: toko }))).returning();
  const lacak = hasil.flatMap((p) => {
    const status = p.estimasi_tiba <= sekarang ? 'terkirim' : 'dikirim';
    return pelacakanPesanan({ ...p, status }, sekarang).map((b) => ({
      sim_pesanan_id: p.id, waktu: b.waktu, kode: b.kode, lokasi: b.lokasi, keterangan: b.keterangan,
    }));
  });
  await tx.insert(simPelacakan).values(lacak);
  const cair = baru.flatMap((p) => pencairanPesanan(p));
  if (cair.length) await tx.insert(simPencairan).values(cair.map((b) => ({ ...b, sim_toko_id: toko })));
}

export async function majukanJam(db: Db, toko: string, jam = 24): Promise<KejadianWebhook[]> {
  if (!Number.isSafeInteger(jam) || jam <= 0) throw new Error('Jumlah jam harus bilangan bulat positif.');
  return ikutJamToko(db, toko, async (tx, sebelum) => {
    const sekarang = tambahJam(sebelum, jam);
    await tx.update(simJam).set({ sekarang }).where(eq(simJam.sim_toko_id, toko));
    const pesanan = await tx.select().from(simPesanan).where(eq(simPesanan.sim_toko_id, toko));
    const langkah = { tx, toko, sebelum, sekarang, pesanan };
    const klaim = await putuskanYangMenunggu(langkah);
    const retur = await kembalikanDanaRetur(langkah);
    await majukanPengiriman(langkah);
    await tambahPesanan(langkah);
    return [...klaim, ...retur, kejadian({ toko, sekarang, jenis: 'jam.maju', data: {} })];
  });
}
