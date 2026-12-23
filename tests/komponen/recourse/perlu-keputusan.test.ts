import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { PerluKeputusan } from '@/komponen/recourse/perlu-keputusan';
import type { Papan, RingkasKasus } from '@/layanan/papan';

const TENGGAT = '2026-12-03T02:00:00.000Z';
const kasus = (id: string, nomor: string): RingkasKasus => ({
  id, jenis: 'paket_hilang', nomor_pesanan: [nomor], jasa_kirim: 'jnt', nilai_klaim: 120000, tenggat: TENGGAT,
  status: 'terbuka', status_run: 'menunggu_manusia',
});
const kartu = (id: string, nomor: string): Papan['perlu_keputusan'][number] => ({
  persetujuan_id: `p-${id}`, kasus_id: id, jenis: 'izin', judul: `Ajukan klaim paket hilang, pesanan ${nomor}`, tenggat: TENGGAT,
});
const tampil = (perlu: Papan['perlu_keputusan'], sekarang: string) => renderToStaticMarkup(
  createElement(PerluKeputusan, { perlu, kasus: [kasus('a', 'A1128'), kasus('b', 'A1131')], sekarang: new Date(sekarang) }),
);

test('hanya keputusan pertama yang ditanyakan, beserta jumlah seluruhnya dan tautan ke kasusnya', () => {
  const html = tampil([kartu('a', 'A1128'), kartu('b', 'A1131')], '2026-12-01T02:00:00Z');
  expect(html).toContain('1 dari 2');
  expect(html).toContain('pesanan A1128');
  expect(html).not.toContain('A1131');
  expect(html).toContain('href="/kasus/a"');
  expect(html).toContain('Rp120.000');
});

test('tenggat menjadi merah hanya bila sisanya di bawah 24 jam', () => {
  expect(tampil([kartu('a', 'A1128')], '2026-12-02T02:00:00Z')).not.toContain('bg-destructive');
  expect(tampil([kartu('a', 'A1128')], '2026-12-02T02:00:00.001Z')).toContain('bg-destructive');
});

test('tanpa kartu yang menunggu, tidak ada tombol keputusan', () => {
  const html = tampil([], '2026-12-01T02:00:00Z');
  expect(html).toContain('Tidak ada yang perlu Anda putuskan');
  expect(html).not.toContain('href=');
});
