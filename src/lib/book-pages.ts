/** Potong satu paragraf panjang jadi bagian yang muat, di batas kata. */
function splitLong(text: string, limit: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    let w = word;
    while (w.length > limit) {
      if (cur) {
        out.push(cur);
        cur = "";
      }
      out.push(w.slice(0, limit));
      w = w.slice(limit);
    }
    if (cur && cur.length + 1 + w.length > limit) {
      out.push(cur);
      cur = w;
    } else {
      cur = cur ? `${cur} ${w}` : w;
    }
  }
  if (cur) out.push(cur);
  return out;
}

/**
 * Bagi pesan ke halaman-halaman buku: tiap halaman paling banyak `limit` karakter,
 * paragraf tetap utuh selama muat, dan tidak ada kata yang hilang.
 */
export function paginateMessage(message: string, limit = 280): string[] {
  const parts = message
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .flatMap((p) => (p.length > limit ? splitLong(p, limit) : [p]));
  const pages: string[] = [];
  for (const part of parts) {
    const last = pages[pages.length - 1];
    if (last !== undefined && last.length + 2 + part.length <= limit) {
      pages[pages.length - 1] = `${last}\n\n${part}`;
    } else {
      pages.push(part);
    }
  }
  return pages;
}
