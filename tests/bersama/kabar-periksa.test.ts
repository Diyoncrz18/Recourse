import { expect, test } from 'vitest';
import { bacaKabar } from '@/bersama/kabar-periksa';

function jawabanBerpotongan(teks: string, ukuran: number) {
  const bita = new TextEncoder().encode(teks);
  return new Response(new ReadableStream({
    start(c) {
      for (let i = 0; i < bita.length; i += ukuran) c.enqueue(bita.slice(i, i + ukuran));
      c.close();
    },
  }));
}

test('baris kabar tetap utuh walau potongan jaringan memotongnya di sembarang tempat', async () => {
  const kabar = [{ langkah: 'cek_tenggat', lewat: 1 }, { galat: { kode: 'X', pesan: 'Tidak menjawab…' } }];
  const teks = kabar.map((k) => JSON.stringify(k) + '\n').join('');
  for (const ukuran of [1, 7, teks.length * 2]) {
    const terbaca = [];
    for await (const k of bacaKabar(jawabanBerpotongan(teks, ukuran))) terbaca.push(k);
    expect(terbaca).toEqual(kabar);
  }
});
