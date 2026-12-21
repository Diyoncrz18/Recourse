const isi = new Map<string, { value: string }>();
type Pemasangan = { nama: string; nilai: string; opsi?: object };

export const kukiTiruan = {
  terakhir: undefined as Pemasangan | undefined,
  get(nama: string) {
    return isi.get(nama);
  },
  set(nama: string, nilai: string, opsi?: object) {
    isi.set(nama, { value: nilai });
    this.terakhir = { nama, nilai, opsi };
  },
  delete(nama: string) {
    isi.delete(nama);
  },
  kosongkan() {
    isi.clear();
    this.terakhir = undefined;
  },
};
