import { namaJasaKirim, rupiah } from '@/bersama/format';
import type { JenisKasus } from '@/bersama/nilai';
import { StatusKasusLabel, kasusSelesai } from '@/komponen/recourse/status-kasus';
import { Tenggat } from '@/komponen/recourse/tenggat';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/komponen/ui/table';
import type { RingkasKasus } from '@/layanan/papan';

const NAMA_JENIS: Record<JenisKasus, string> = {
  paket_hilang: 'Paket hilang', retur: 'Retur pembeli', selisih_berat: 'Selisih berat',
};

// Di ponsel tenggat dan status pindah ke dua kolom pertama, supaya tabel tidak perlu digeser.
export function TabelKasus({ kasus, sekarang }: { kasus: RingkasKasus[]; sekarang: Date }) {
  return (
    <Table className="text-base">
      <TableHeader>
        <TableRow className="text-[0.9375rem] hover:bg-transparent">
          <TableHead className="pl-0 font-medium text-muted-foreground sm:w-2/5">Pesanan</TableHead>
          <TableHead className="pr-0 text-right font-medium text-muted-foreground sm:pr-2 sm:text-left">Nilai klaim</TableHead>
          <TableHead className="hidden font-medium text-muted-foreground sm:table-cell">Tenggat</TableHead>
          <TableHead className="hidden pr-0 font-medium text-muted-foreground sm:table-cell">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {kasus.map((k) => {
          const tenggat = !k.tenggat || (kasusSelesai(k.status) && k.status !== 'hangus')
            ? '-' : <Tenggat tenggat={k.tenggat} sekarang={sekarang} />;
          const status = <StatusKasusLabel status={k.status} statusRun={k.status_run} />;
          return (
            <TableRow key={k.id} className={kasusSelesai(k.status) ? 'text-muted-foreground' : undefined}>
              <TableCell className="py-4 pl-0 whitespace-normal">
                <span className="font-semibold">{k.nomor_pesanan.join(', ')}</span>
                <span className="block text-[0.9375rem] text-muted-foreground">{NAMA_JENIS[k.jenis]}, {namaJasaKirim(k.jasa_kirim)}</span>
                <span className="mt-1 block text-[0.9375rem] sm:hidden">{tenggat}</span>
              </TableCell>
              <TableCell className="py-4 pr-0 text-right align-top sm:pr-2 sm:text-left sm:align-middle">
                <span className="font-semibold tabular-nums">{k.nilai_klaim === null ? '-' : rupiah(k.nilai_klaim)}</span>
                <span className="mt-1 flex justify-end sm:hidden">{status}</span>
              </TableCell>
              <TableCell className="hidden sm:table-cell">{tenggat}</TableCell>
              <TableCell className="hidden pr-0 sm:table-cell">{status}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
