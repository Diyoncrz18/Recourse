import { SkemaBarisPencairan, SkemaPesanan, SkemaRetur } from '@/bersama/tipe-pasar';
import type { DataBenih } from '@/sim/benih';

// Skema respons membuang kolom internal PasarSim seperti macet dan foto.
export function dataApi(d: DataBenih) {
  const pesanan = d.pesanan.map((p) => SkemaPesanan.parse({
    ...p, dibuat_pada: p.dibuat_pada.toISOString(), dikirim_pada: p.dikirim_pada.toISOString(),
    estimasi_tiba: p.estimasi_tiba.toISOString(),
  }));
  pesanan.sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada) || b.nomor.localeCompare(a.nomor));
  const pencairan = d.pencairan.map((b, i) => SkemaBarisPencairan.parse({
    ...b, id: i + 1, dicatat_pada: b.dicatat_pada.toISOString(), id_klaim: null,
  }));
  pencairan.sort((a, b) => a.dicatat_pada.localeCompare(b.dicatat_pada) || a.id - b.id);
  const retur = d.retur.map((r, i) => SkemaRetur.parse({
    ...r, id: 'R' + (i + 1), jumlah_foto: r.foto.length, dibuat_pada: r.dibuat_pada.toISOString(),
    tenggat: r.tenggat.toISOString(), ditanggapi_pada: r.ditanggapi_pada?.toISOString() ?? null,
    alasan_tanggapan: null,
  }));
  return { pesanan, pencairan, retur };
}
