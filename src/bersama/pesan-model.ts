// Bentuk pesan Chat Completions OpenAI, dipakai untuk memanggil model dan disimpan di kolom langkah.isi.
export type PanggilanFungsi = { id: string; type: 'function'; function: { name: string; arguments: string } };
export type BagianPesan = { type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } };
export type PesanAsisten = { role: 'assistant'; content?: string | null; tool_calls?: PanggilanFungsi[] };
export type Pesan =
  | { role: 'system'; content: string }
  | { role: 'user'; content: string | BagianPesan[] }
  | PesanAsisten
  | { role: 'tool'; tool_call_id: string; content: string };
export type DeklarasiAlat = { type: 'function'; function: { name: string; description: string; parameters: Record<string, unknown> } };

// Sebagian penyedia mengirim teks kosong untuk alat tanpa argumen.
export function bacaArgumen(teks: string): unknown {
  return teks === '' ? {} : JSON.parse(teks);
}
