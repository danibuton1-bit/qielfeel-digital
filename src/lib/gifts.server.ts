import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { normalizeAnswer } from "./gift-utils";
import type { GiftContent, GiftPhoto, IntroId } from "./gift-types";
import { THEME_IDS, type ThemeId } from "./templates";

export const BUCKET = "gift-photos";
type GiftRow = Database["public"]["Tables"]["gifts"]["Row"];

export async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export function randomId(length: number): string {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const b of bytes) out += alphabet.charAt(b % alphabet.length);
  return out;
}

export async function hashAnswer(slug: string, answer: string): Promise<string> {
  const data = new TextEncoder().encode(`${slug}:${normalizeAnswer(answer)}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

const storedPhotos = z.array(z.object({ path: z.string(), caption: z.string().catch("") })).catch([]);

export async function signPhotos(raw: unknown): Promise<GiftPhoto[]> {
  const photos = storedPhotos.parse(raw);
  if (photos.length === 0) return [];
  const supabase = await db();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(photos.map((p) => p.path), 60 * 60 * 12);
  if (error || !data) {
    console.error("signPhotos failed", error);
    return [];
  }
  const base = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
  const out: GiftPhoto[] = [];
  photos.forEach((p, i) => {
    const signed = data[i]?.signedUrl;
    if (!signed) return;
    const u = new URL(signed);
    out.push({ path: p.path, caption: p.caption, url: `${base ?? u.origin}${u.pathname}${u.search}` });
  });
  return out;
}

export async function fetchGift(slug: string): Promise<GiftRow | null> {
  const supabase = await db();
  const { data, error } = await supabase.from("gifts").select("*").eq("slug", slug).maybeSingle();
  if (error) throw new Error("Gagal memuat kado");
  return data;
}

export async function toContent(row: GiftRow): Promise<GiftContent> {
  const theme = (THEME_IDS as string[]).includes(row.theme) ? (row.theme as ThemeId) : "lilac";
  const intro: IntroId = row.intro === "kupu" || row.intro === "none" ? row.intro : "template";
  return {
    templateId: row.template_id,
    theme,
    senderName: row.sender_name,
    recipientName: row.recipient_name,
    title: row.title,
    message: row.message,
    closingMessage: row.closing_message,
    photos: await signPhotos(row.photos),
    songUrl: row.song_url,
    intro,
  };
}
