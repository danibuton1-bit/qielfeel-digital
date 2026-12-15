import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { BUCKET, db, fetchGift, hashAnswer, randomId, toContent } from "./gifts.server";
import { isValidPin, youtubeId } from "./gift-utils";
import type { GiftReply, LockType } from "./gift-types";
import { TEMPLATE_IDS, THEME_IDS } from "./templates";

const slugSchema = z.string().regex(/^[a-z0-9]{6,20}$/);
const photoSchema = z.object({
  path: z.string().regex(/^[a-z0-9]{20,40}\.jpg$/),
  caption: z.string().trim().max(80),
});
const giftSchema = z.object({
  templateId: z.string().refine((v) => TEMPLATE_IDS.includes(v), "Template tidak dikenal"),
  theme: z.enum(THEME_IDS),
  senderName: z.string().trim().min(1).max(40),
  recipientName: z.string().trim().min(1).max(40),
  title: z.string().trim().max(80),
  message: z.string().trim().min(1).max(3000),
  closingMessage: z.string().trim().max(300),
  photos: z.array(photoSchema).max(8),
  songUrl: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || youtubeId(v) !== null, "Link lagu harus dari YouTube"),
  intro: z.enum(["template", "kupu", "none"]),
  lockType: z.enum(["none", "pin", "question"]),
  lockQuestion: z.string().trim().max(120),
  lockAnswer: z.string().trim().max(60),
});
type GiftInput = z.infer<typeof giftSchema>;

function checkLock(input: GiftInput, hasExistingAnswer: boolean) {
  if (input.lockType === "none") return;
  if (input.lockType === "question" && input.lockQuestion === "")
    throw new Error("Tulis pertanyaan rahasianya dulu ya");
  if (input.lockAnswer === "") {
    if (!hasExistingAnswer) throw new Error("Isi jawaban kuncinya dulu ya");
    return;
  }
  if (input.lockType === "pin" && !isValidPin(input.lockAnswer))
    throw new Error("PIN harus 4–6 angka");
}

function giftColumns(input: GiftInput) {
  return {
    template_id: input.templateId,
    theme: input.theme,
    sender_name: input.senderName,
    recipient_name: input.recipientName,
    title: input.title,
    message: input.message,
    closing_message: input.closingMessage,
    photos: input.photos,
    song_url: input.songUrl,
    intro: input.intro,
    lock_type: input.lockType,
    lock_question: input.lockType === "question" ? input.lockQuestion : "",
  };
}

/** ID template yang disembunyikan admin. */
export const getHiddenTemplates = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const supabase = await db();
    const { data, error } = await supabase
      .from("template_settings")
      .select("template_id")
      .eq("is_visible", false);
    if (error) throw error;
    return data.map((r) => r.template_id);
  } catch (e) {
    console.error("getHiddenTemplates failed", e);
    return [] as string[];
  }
});

export const uploadGiftPhoto = createServerFn({ method: "POST" })
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Format upload salah");
    const file = d.get("file");
    if (!(file instanceof File)) throw new Error("Foto tidak ditemukan");
    if (file.size > 5 * 1024 * 1024) throw new Error("Foto terlalu besar");
    return { file };
  })
  .handler(async ({ data }) => {
    const bytes = new Uint8Array(await data.file.arrayBuffer());
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("Foto harus berformat JPEG");
    const path = `${randomId(28)}.jpg`;
    const supabase = await db();
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType: "image/jpeg" });
    if (error) {
      console.error("upload failed", error);
      throw new Error("Gagal mengunggah foto");
    }
    return { path };
  });

export const createGift = createServerFn({ method: "POST" })
  .inputValidator((d) => giftSchema.parse(d))
  .handler(async ({ data }) => {
    checkLock(data, false);
    const slug = randomId(10);
    const editToken = randomId(32);
    const supabase = await db();
    const { error } = await supabase.from("gifts").insert({
      ...giftColumns(data),
      slug,
      edit_token: editToken,
      lock_answer_hash: data.lockType === "none" ? "" : await hashAnswer(slug, data.lockAnswer),
    });
    if (error) {
      console.error("createGift failed", error);
      throw new Error("Gagal membuat kado, coba lagi ya");
    }
    return { slug, editToken };
  });

export const getGift = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: slugSchema }).parse(d))
  .handler(async ({ data }) => {
    const row = await fetchGift(data.slug);
    if (!row) return null;
    if (row.lock_type !== "none") {
      return {
        locked: true as const,
        lockType: row.lock_type as LockType,
        lockQuestion: row.lock_question,
        recipientName: row.recipient_name,
        theme: row.theme,
      };
    }
    return { locked: false as const, gift: await toContent(row) };
  });

export const unlockGift = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ slug: slugSchema, answer: z.string().max(60) }).parse(d))
  .handler(async ({ data }) => {
    const row = await fetchGift(data.slug);
    if (!row) return { ok: false as const };
    if (row.lock_type !== "none" && (await hashAnswer(data.slug, data.answer)) !== row.lock_answer_hash)
      return { ok: false as const };
    return { ok: true as const, gift: await toContent(row) };
  });

export const markGiftOpened = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ slug: slugSchema }).parse(d))
  .handler(async ({ data }) => {
    const supabase = await db();
    await supabase.rpc("increment_gift_view", { _slug: data.slug });
    return { ok: true };
  });

export const sendReply = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        slug: slugSchema,
        name: z.string().trim().max(40),
        message: z.string().trim().min(1).max(1000),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const row = await fetchGift(data.slug);
    if (!row) throw new Error("Kado tidak ditemukan");
    const supabase = await db();
    const { error } = await supabase
      .from("gift_replies")
      .insert({ gift_id: row.id, sender_name: data.name, message: data.message });
    if (error) throw new Error("Gagal mengirim balasan");
    return { ok: true };
  });

const editKey = z.object({ slug: slugSchema, token: z.string().min(10).max(64) });

export const getGiftForEdit = createServerFn({ method: "GET" })
  .inputValidator((d) => editKey.parse(d))
  .handler(async ({ data }) => {
    const row = await fetchGift(data.slug);
    if (!row || row.edit_token !== data.token) return null;
    const supabase = await db();
    const { data: replies } = await supabase
      .from("gift_replies")
      .select("id, sender_name, message, created_at")
      .eq("gift_id", row.id)
      .order("created_at", { ascending: false })
      .limit(200);
    return {
      gift: await toContent(row),
      lockType: row.lock_type as LockType,
      lockQuestion: row.lock_question,
      viewCount: row.view_count,
      replies: (replies ?? []).map(
        (r): GiftReply => ({ id: r.id, name: r.sender_name, message: r.message, createdAt: r.created_at }),
      ),
    };
  });

export const updateGift = createServerFn({ method: "POST" })
  .inputValidator((d) => editKey.extend({ gift: giftSchema }).parse(d))
  .handler(async ({ data }) => {
    const row = await fetchGift(data.slug);
    if (!row || row.edit_token !== data.token) throw new Error("Link kelola tidak valid");
    const sameLock = row.lock_type === data.gift.lockType && row.lock_answer_hash !== "";
    checkLock(data.gift, sameLock);
    let hash = row.lock_answer_hash;
    if (data.gift.lockType === "none") hash = "";
    else if (data.gift.lockAnswer !== "") hash = await hashAnswer(data.slug, data.gift.lockAnswer);
    const supabase = await db();
    const { error } = await supabase
      .from("gifts")
      .update({ ...giftColumns(data.gift), lock_answer_hash: hash, updated_at: new Date().toISOString() })
      .eq("id", row.id);
    if (error) throw new Error("Gagal menyimpan perubahan");
    return { ok: true };
  });
