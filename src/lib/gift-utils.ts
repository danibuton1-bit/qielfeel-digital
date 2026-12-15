/** Jawaban kunci dibandingkan tanpa peduli huruf besar/kecil dan spasi berlebih. */
export function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Ambil ID video dari link YouTube; null kalau bukan link YouTube yang valid. */
export function youtubeId(url: string): string | null {
  const m = url
    .trim()
    .match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/|music\.youtube\.com\/watch\?(?:.*&)?v=)([\w-]{11})/);
  return m?.[1] ?? null;
}

export function isValidPin(value: string): boolean {
  return /^\d{4,6}$/.test(value.trim());
}
