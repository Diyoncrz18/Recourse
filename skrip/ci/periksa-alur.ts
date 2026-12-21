// Pelari job periksa-alur: mengumpulkan data PR dari event GitHub dan git, lalu menilainya dengan periksaAlur.
// Semua aturan ada di alur.ts. Dijalankan workflow .github/workflows/alur-pr.yml: npx tsx skrip/ci/periksa-alur.ts
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import * as z from 'zod';
import { barisBaruDariDiff, berkasDariNameStatus, nomorIssueDariCabang, periksaAlur } from './alur';
import type { Pelanggaran } from './alur';

// repo bernilai null bila fork asalnya sudah dihapus.
const SkemaCabang = z.object({ ref: z.string(), sha: z.string(), label: z.string(), repo: z.object({ full_name: z.string() }).nullable() });
const SkemaEvent = z.object({
  pull_request: z.object({
    title: z.string(), body: z.string().nullable(), base: SkemaCabang, head: SkemaCabang,
    labels: z.array(z.object({ name: z.string() })),
  }),
});
const SkemaPaket = z.object({
  dependencies: z.record(z.string(), z.string()).optional(),
  devDependencies: z.record(z.string(), z.string()).optional(),
});

const jalankan = (perintah: string, argumen: string[]) =>
  execFileSync(perintah, argumen, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const git = (...argumen: string[]) => jalankan('git', argumen);
// Teks perintah alur kerja GitHub harus meloloskan %, CR, dan LF.
const lolos = (teks: string) => teks.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');

const jalurEvent = process.env.GITHUB_EVENT_PATH;
if (!jalurEvent) throw new Error('GITHUB_EVENT_PATH kosong. Jalankan skrip ini lewat workflow Alur PR pada event pull_request.');
const pr = SkemaEvent.parse(JSON.parse(readFileSync(jalurEvent, 'utf8'))).pull_request;
const dasar = pr.base.sha;
const kepala = pr.head.sha;
// Cabang fork dinamai pemilik:cabang, supaya fork bernama development tidak lolos sebagai PR rilis.
const cabangKepala = pr.head.repo?.full_name === pr.base.repo?.full_name ? pr.head.ref : pr.head.label;
const paketDi = (sha: string) => SkemaPaket.parse(JSON.parse(git('show', `${sha}:package.json`)));

const pelanggaran: Pelanggaran[] = periksaAlur({
  judul: pr.title,
  badan: pr.body ?? '',
  dasar: pr.base.ref,
  kepala: cabangKepala,
  label: pr.labels.map((l) => l.name),
  pesanCommit: git('log', '--format=%B%x1e', `${dasar}..${kepala}`).split('\x1e').map((p) => p.trim()).filter(Boolean),
  berkas: berkasDariNameStatus(git('diff', '--name-status', '-M', `${dasar}...${kepala}`)),
  barisBaru: barisBaruDariDiff(git('diff', '-U0', '--no-color', `${dasar}...${kepala}`)),
  paket: paketDi(kepala),
  paketDasar: paketDi(dasar),
});

const nomor = nomorIssueDariCabang(cabangKepala);
if (pr.base.ref === 'development' && nomor !== null) {
  let keadaan: string;
  try {
    keadaan = jalankan('gh', ['issue', 'view', String(nomor), '--json', 'state', '--jq', '.state']).trim();
  } catch (galat) {
    // Galat gh dicatat sebagai pelanggaran, supaya issue yang tidak bisa dibaca tidak diloloskan diam-diam.
    keadaan = `galat: ${String((galat as { stderr?: unknown }).stderr ?? galat).trim()}`;
  }
  if (keadaan !== 'OPEN') {
    pelanggaran.push({ kode: 'ISSUE', pesan: `Pastikan issue #${nomor} masih terbuka, karena gh menjawab ${keadaan}.` });
  }
}

for (const p of pelanggaran) console.log(`::error title=${p.kode}::${lolos(p.pesan)}`);
if (pelanggaran.length === 0) console.log('Alur PR lolos semua aturan.');

const ringkasan = process.env.GITHUB_STEP_SUMMARY;
if (ringkasan) {
  appendFileSync(ringkasan, pelanggaran.length === 0
    ? '## Alur PR lolos\n'
    : `## Alur PR: ${pelanggaran.length} pelanggaran\n\n${pelanggaran.map((p) => `- **${p.kode}**: ${p.pesan}`).join('\n')}\n`);
}
process.exitCode = pelanggaran.length > 0 ? 1 : 0;
