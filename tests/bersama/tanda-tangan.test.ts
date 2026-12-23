import { createHmac } from 'node:crypto';
import { expect, test } from 'vitest';
import { tandaTangani, verifikasiTandaTangan } from '@/bersama/tanda-tangan';

test('hanya tanda tangan yang benar yang lolos', () => {
  const t = tandaTangani('{"a":1}', 'rahasia');
  // Dihitung terpisah: printf '{"a":1}' | openssl dgst -sha256 -hmac rahasia
  expect(t).toBe('sha256=08836e62b4f33c64dcda4ca602ea06519a05339dcda19c9f03451d6097a6083b');
  expect(verifikasiTandaTangan('{"a":1}', t, 'rahasia')).toBe(true);
  expect(verifikasiTandaTangan('{"a":2}', t, 'rahasia')).toBe(false);     // badan diubah
  expect(verifikasiTandaTangan('{"a":1}', t, 'lain')).toBe(false);        // rahasia lain
  expect(verifikasiTandaTangan('{"a":1}', null, 'rahasia')).toBe(false);  // header tidak ada
});

test('tanda tangan yang panjangnya salah ditolak tanpa melempar', () => {
  expect(verifikasiTandaTangan('{"a":1}', 'sha256=abc', 'rahasia')).toBe(false);
  expect(verifikasiTandaTangan('{"a":1}', 'ngawur', 'rahasia')).toBe(false);
  // Jumlah karakternya pas, jumlah bitanya tidak. timingSafeEqual menghitung bita.
  expect(verifikasiTandaTangan('{"a":1}', 'sha256=' + 'é'.repeat(64), 'rahasia')).toBe(false);
});

test('rahasia kosong ditolak saat menandatangani dan saat memeriksa', () => {
  const palsu = 'sha256=' + createHmac('sha256', '').update('{"a":1}').digest('hex');
  expect(() => tandaTangani('{"a":1}', '')).toThrow('WEBHOOK_SECRET belum diisi.');
  expect(() => verifikasiTandaTangan('{"a":1}', palsu, '')).toThrow('WEBHOOK_SECRET belum diisi.');
});
