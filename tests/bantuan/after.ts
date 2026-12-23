// Pengganti after() dari next/server: pekerjaannya langsung berjalan, dan uji menunggunya lewat selesai().
// vi.mock tidak diangkat dari berkas ini, jadi berkas uji pemakainya memasangnya sendiri seperti kukiTiruan.
const berjalan: Promise<unknown>[] = [];

export const afterTiruan = {
  jadwalkan(kerja: () => unknown) {
    berjalan.push(Promise.resolve().then(kerja));
  },
  async selesai() {
    await Promise.all(berjalan.splice(0));
  },
};
