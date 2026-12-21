// Baca konfigurasi saat dipakai agar build dan uji tidak memerlukan rahasia produksi.
export function alamatAplikasi() {
  const alamat = process.env.APP_URL;
  if (!alamat) throw new Error('APP_URL belum diisi.');
  return alamat.replace(/\/+$/, '');
}

export function alamatPasar() {
  const alamat = process.env.PASARSIM_URL;
  if (!alamat || alamat.startsWith('/')) return alamatAplikasi() + (alamat || '/sim/api/v1');
  return alamat;
}

export const kunciAdminPasar = () => process.env.PASARSIM_ADMIN_KEY;
export const produksi = () => process.env.NODE_ENV === 'production';
