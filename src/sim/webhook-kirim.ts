// 03-kontrak-api.md bagian D. Kejadian yang gagal terkirim tertutup oleh "Periksa sekarang", jadi tidak diulang.
import { tandaTangani } from '@/bersama/tanda-tangan';
import type { KejadianWebhook } from '@/bersama/tipe-pasar';

export async function kirimWebhook(url: string, k: KejadianWebhook, rahasia: string): Promise<boolean> {
  try {
    const badan = JSON.stringify(k);
    const r = await fetch(url, {
      method: 'POST', body: badan, signal: AbortSignal.timeout(10_000),
      headers: { 'Content-Type': 'application/json', 'X-PasarSim-Tanda-Tangan': tandaTangani(badan, rahasia) },
    });
    await r.body?.cancel();
    if (!r.ok) throw new Error(`Penerima menjawab ${r.status}.`);
    return true;
  } catch (e) {
    console.error(`Webhook ${k.jenis} ${k.id} gagal dikirim:`, e);
    return false;
  }
}

export async function kirimSemua(url: string, daftar: KejadianWebhook[], rahasia: string): Promise<void> {
  for (const k of daftar) await kirimWebhook(url, k, rahasia);
}
