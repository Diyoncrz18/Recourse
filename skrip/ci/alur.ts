// Aturan alur PR dari 05-aturan-penulisan-kode.md bagian 8 dan 11 sampai 16. Fungsi murni, tanpa jaringan dan tanpa git.

export type BerkasPr = { jalur: string; status: 'A' | 'M' | 'D' | 'R'; jalurLama?: string };
export type Paket = { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
export type DataPr = {
  judul: string; badan: string; dasar: string; kepala: string; label: string[];
  pesanCommit: string[]; berkas: BerkasPr[]; barisBaru: { jalur: string; isi: string }[];
  paket: Paket; paketDasar: Paket;
};
export type KodeAlur = 'CABANG' | 'JUDUL' | 'ISSUE' | 'DEFINISI_SELESAI' | 'COMMIT' | 'TANDA_PISAH' | 'PROGRES'
  | 'UJI' | 'MIGRASI' | 'BERKAS_RAHASIA' | 'VERSI_DEPENDENSI' | 'ALASAN_DEPENDENSI' | 'TODO';
export type Pelanggaran = { kode: KodeAlur; pesan: string };

type JenisPr = 'issue' | 'dok' | 'rilis';

// 05-aturan-penulisan-kode.md bagian 15: jumlah butir definisi selesai.
const JUMLAH_BUTIR_DEFINISI = 9;

const POLA_ISSUE = /^issue-(\d+)-[a-z0-9-]+$/;
const POLA_DOK = /^dok-[a-z0-9-]+$/;
// Ringkasan 1 sampai 72 karakter, diawali huruf kecil atau angka, dan tidak diakhiri titik.
const POLA_JUDUL = /^(feat|fix|refactor|test|docs|chore|build)(\((inti|agen|layanan|sim|db|api|ui|bersama)\))?: [a-z0-9](.{0,70}[^.])?$/;
const POLA_RILIS = /^rilis: \S/;
const POLA_VERSI = /^\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$/;
const TANDA_PISAH = /[\u2013\u2014]/;
const TRAILER_AI = /^co-authored-by:.*(claude|anthropic|copilot|openai|codex|chatgpt|gemini|cursor)/im;
const MIGRASI_LAMA = /^drizzle\/([^/]+\.sql|meta\/[^/]+_snapshot\.json)$/;
const KODE_APLIKASI = /^src\/.*\.tsx?$/;
const TODO_TANPA_ISSUE = /TODO(?!\(#\d+\))/;

const langgar = (kode: KodeAlur, pesan: string): Pelanggaran => ({ kode, pesan });
// Berkas berganti nama dinilai dari jalur baru dan jalur lamanya.
const jalurBerkas = (b: BerkasPr) => [b.jalur, b.jalurLama ?? b.jalur];
const daftarPaket = (p: Paket): Record<string, string> => ({ ...p.dependencies, ...p.devDependencies });

export function nomorIssueDariCabang(kepala: string): number | null {
  const cocok = POLA_ISSUE.exec(kepala);
  return cocok ? Number(cocok[1]) : null;
}

// Masukan: keluaran `git diff --name-status -M`.
export function berkasDariNameStatus(keluaran: string): BerkasPr[] {
  return keluaran.split('\n').filter(Boolean).map((baris) => {
    const [kodeStatus, jalur, jalurBaru] = baris.split('\t');
    const huruf = kodeStatus[0];
    if (huruf === 'R') return { jalur: jalurBaru, status: 'R', jalurLama: jalur };
    // Status lain seperti T (jenis berkas berubah) dianggap perubahan biasa.
    return { jalur, status: huruf === 'A' || huruf === 'D' ? huruf : 'M' };
  });
}

// Masukan: keluaran `git diff -U0 --no-color`. Berkas biner tidak punya baris +++ dan berkas terhapus menunjuk /dev/null.
export function barisBaruDariDiff(diff: string): { jalur: string; isi: string }[] {
  const hasil: { jalur: string; isi: string }[] = [];
  let jalur: string | null = null;
  let diKepala = false;
  for (const baris of diff.split('\n')) {
    if (baris.startsWith('diff --git ')) {
      jalur = null;
      diKepala = true;
    } else if (diKepala && baris.startsWith('+++ ')) {
      jalur = baris === '+++ /dev/null' ? null : baris.slice('+++ b/'.length);
    } else if (baris.startsWith('@@')) {
      diKepala = false;
    } else if (!diKepala && jalur !== null && baris.startsWith('+')) {
      hasil.push({ jalur, isi: baris.slice(1) });
    }
  }
  return hasil;
}

export function periksaAlur(pr: DataPr): Pelanggaran[] {
  const jenis = jenisPr(pr);
  const umum = [...periksaCabang(pr, jenis), ...periksaJudul(pr, jenis), ...periksaTandaPisah(pr, jenis)];
  // PR rilis berisi PR yang sudah lolos, dan cabang yang tidak dikenal sudah gagal di CABANG.
  if (jenis !== 'issue' && jenis !== 'dok') return umum;
  const kerja = [...periksaCommit(pr), ...periksaMigrasi(pr), ...periksaBerkasRahasia(pr),
    ...periksaVersiDependensi(pr), ...periksaAlasanDependensi(pr), ...periksaTodo(pr)];
  if (jenis === 'dok') return [...umum, ...kerja];
  return [...umum, ...periksaIssue(pr), ...periksaDefinisiSelesai(pr), ...periksaProgres(pr), ...periksaUji(pr), ...kerja];
}

function jenisPr({ dasar, kepala }: DataPr): JenisPr | null {
  if (dasar === 'main') return 'rilis';
  if (dasar !== 'development') return null;
  if (POLA_ISSUE.test(kepala)) return 'issue';
  if (POLA_DOK.test(kepala)) return 'dok';
  return null;
}

// Isi bagian "## <judul>" sampai judul ## berikutnya, atau null bila bagian itu tidak ada.
function bagianBadan(badan: string, judul: string): string | null {
  const baris = badan.split(/\r?\n/);
  const awal = baris.findIndex((b) => b.trim() === `## ${judul}`);
  if (awal === -1) return null;
  const sesudah = baris.slice(awal + 1);
  const akhir = sesudah.findIndex((b) => b.startsWith('## '));
  return sesudah.slice(0, akhir === -1 ? undefined : akhir).join('\n');
}

function periksaCabang({ dasar, kepala, berkas }: DataPr, jenis: JenisPr | null): Pelanggaran[] {
  if (jenis === 'rilis') {
    return kepala === 'development' ? [] : [langgar('CABANG', `PR ke main hanya boleh dari development, bukan dari ${kepala}.`)];
  }
  if (dasar !== 'development') return [langgar('CABANG', `Arahkan PR ke development, bukan ke ${dasar}.`)];
  if (jenis === null) return [langgar('CABANG', `Ganti nama cabang ${kepala} menjadi issue-<nomor>-<ringkas> atau dok-<ringkas>.`)];
  if (jenis === 'issue') return [];
  return berkas
    .filter((b) => jalurBerkas(b).some((j) => !j.startsWith('docs/') && !j.endsWith('.md')))
    .map((b) => langgar('CABANG', `Pindahkan perubahan ${b.jalur} ke cabang issue-<nomor>-<ringkas>, karena cabang dok- hanya boleh mengubah dokumen.`));
}

function periksaJudul({ judul }: DataPr, jenis: JenisPr | null): Pelanggaran[] {
  if (jenis === 'rilis') {
    return POLA_RILIS.test(judul) ? [] : [langgar('JUDUL', 'Tulis judul PR rilis sebagai rilis: <isi singkat>.')];
  }
  if (!POLA_JUDUL.test(judul)) {
    return [langgar('JUDUL', 'Tulis judul PR sebagai <jenis>(<ruang>): <ringkasan huruf kecil tanpa titik, paling panjang 72 karakter>.')];
  }
  if (jenis === 'dok' && !judul.startsWith('docs')) return [langgar('JUDUL', 'Ganti jenis judul PR menjadi docs, karena cabang dok- hanya mengubah dokumen.')];
  return [];
}

function periksaTandaPisah({ judul, badan, barisBaru }: DataPr, jenis: JenisPr | null): Pelanggaran[] {
  const tempat = new Set<string>();
  if (TANDA_PISAH.test(judul)) tempat.add('judul PR');
  if (TANDA_PISAH.test(badan)) tempat.add('badan PR');
  if (jenis !== 'rilis') barisBaru.filter((b) => TANDA_PISAH.test(b.isi)).forEach((b) => tempat.add(b.jalur));
  return [...tempat].map((t) => langgar('TANDA_PISAH', `Ganti tanda pisah panjang atau sedang di ${t} dengan titik, koma, titik dua, atau kurung.`));
}

function periksaIssue({ kepala, badan }: DataPr): Pelanggaran[] {
  const nomor = nomorIssueDariCabang(kepala);
  return new RegExp(`\\bcloses #${nomor}\\b`, 'i').test(badan) ? [] : [langgar('ISSUE', `Tambahkan Closes #${nomor} di badan PR.`)];
}

function periksaDefinisiSelesai({ badan }: DataPr): Pelanggaran[] {
  const isi = bagianBadan(badan, 'Definisi selesai');
  if (isi === null) return [langgar('DEFINISI_SELESAI', 'Tambahkan bagian ## Definisi selesai dari templat PR.')];
  const dicentang = isi.match(/^- \[x\]/gim)?.length ?? 0;
  if (!isi.includes('- [ ]') && dicentang >= JUMLAH_BUTIR_DEFINISI) return [];
  return [langgar('DEFINISI_SELESAI',
    `Centang ${JUMLAH_BUTIR_DEFINISI} butir di bagian Definisi selesai begitu semuanya benar (sekarang ${dicentang} tercentang).`)];
}

function periksaCommit({ pesanCommit }: DataPr): Pelanggaran[] {
  return pesanCommit.flatMap((pesan) => {
    const judul = pesan.split('\n')[0].trim();
    const hasil: Pelanggaran[] = [];
    const merge = judul.startsWith('Merge branch ') || judul.startsWith('Merge remote-tracking branch ');
    if (!merge && !POLA_JUDUL.test(judul)) hasil.push(langgar('COMMIT', `Ubah pesan commit "${judul}" menjadi <jenis>(<ruang>): <ringkasan>.`));
    if (TRAILER_AI.test(pesan) || pesan.includes('Generated with')) {
      hasil.push(langgar('COMMIT', `Hapus trailer atau baris atribusi alat AI dari commit "${judul}".`));
    }
    return hasil;
  });
}

function periksaProgres({ berkas }: DataPr): Pelanggaran[] {
  const ubahSrc = berkas.some((b) => jalurBerkas(b).some((j) => j.startsWith('src/')));
  if (!ubahSrc || berkas.some((b) => b.jalur === 'docs/progres-pengerjaan.md')) return [];
  return [langgar('PROGRES', 'Tulis catatan issue di docs/progres-pengerjaan.md bagian 3 dan tulis ulang bagian 1.')];
}

function periksaUji({ berkas, label }: DataPr): Pelanggaran[] {
  if (label.includes('tanpa-uji')) return [];
  const ubahKode = berkas.some((b) => b.status !== 'D' && b.jalur.startsWith('src/') && b.jalur.endsWith('.ts'));
  if (!ubahKode || berkas.some((b) => b.jalur.startsWith('tests/'))) return [];
  return [langgar('UJI', 'Tambahkan uji di tests/ untuk perubahan berkas src/, atau minta peninjau memasang label tanpa-uji.')];
}

function periksaMigrasi({ berkas }: DataPr): Pelanggaran[] {
  // Berkas berganti nama dinilai dari jalur lamanya, karena yang berubah adalah migrasi lama itu.
  return berkas
    .filter((b) => b.status !== 'A' && MIGRASI_LAMA.test(b.jalurLama ?? b.jalur))
    .map((b) => langgar('MIGRASI', `Kembalikan ${b.jalurLama ?? b.jalur}, lalu tulis perubahan skema sebagai migrasi baru lewat npm run db:buat.`));
}

function periksaBerkasRahasia({ berkas }: DataPr): Pelanggaran[] {
  // Menghapus berkas rahasia yang telanjur ada justru perbaikannya, jadi status D dilewati.
  return berkas
    .filter((b) => {
      const nama = b.jalur.slice(b.jalur.lastIndexOf('/') + 1);
      return b.status !== 'D' && nama.startsWith('.env') && nama !== '.env.example';
    })
    .map((b) => langgar('BERKAS_RAHASIA', `Keluarkan ${b.jalur} dari commit, karena rahasia hanya ada di .env.local yang tidak di-commit.`));
}

function periksaVersiDependensi({ paket }: DataPr): Pelanggaran[] {
  return Object.entries(daftarPaket(paket))
    .filter(([, versi]) => !POLA_VERSI.test(versi))
    .map(([nama, versi]) => langgar('VERSI_DEPENDENSI', `Kunci versi ${nama} ke angka persis tanpa ^ atau ~, bukan ${versi}.`));
}

function periksaAlasanDependensi({ paket, paketDasar, badan }: DataPr): Pelanggaran[] {
  const lama = daftarPaket(paketDasar);
  const alasan = bagianBadan(badan, 'Dependensi baru') ?? '';
  return Object.keys(daftarPaket(paket))
    .filter((nama) => !Object.hasOwn(lama, nama) && !alasan.includes(nama))
    .map((nama) => langgar('ALASAN_DEPENDENSI', `Sebut ${nama} beserta alasannya di bagian ## Dependensi baru di badan PR.`));
}

function periksaTodo({ barisBaru }: DataPr): Pelanggaran[] {
  // Hanya kode aplikasi: di uji dan skrip, kata TODO bisa berupa data.
  const jalur = new Set(barisBaru.filter((b) => KODE_APLIKASI.test(b.jalur) && TODO_TANPA_ISSUE.test(b.isi)).map((b) => b.jalur));
  return [...jalur].map((j) => langgar('TODO', `Tulis TODO di ${j} sebagai TODO(#<nomor issue>).`));
}
