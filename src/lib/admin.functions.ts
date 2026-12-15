import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { BUCKET, db } from "./gifts.server";
import { TEMPLATE_IDS } from "./templates";

const PAGE_SIZE = 20;

async function adminCount(): Promise<number> {
  const supabase = await db();
  const { count } = await supabase
    .from("user_roles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");
  return count ?? 0;
}

/** Belum ada admin sama sekali? Dipakai untuk menampilkan form daftar admin pertama. */
export const adminSetupOpen = createServerFn({ method: "GET" }).handler(async () => {
  return { open: (await adminCount()) === 0 };
});

export const adminStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { isAdmin: data === true };
  });

/** Akun pertama yang masuk lewat link rahasia menjadi admin; setelah itu tertutup. */
export const claimAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if ((await adminCount()) > 0) return { ok: false };
    const supabase = await db();
    const { error } = await supabase.from("user_roles").insert({ user_id: context.userId, role: "admin" });
    return { ok: !error };
  });

export const adminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ page: z.number().int().min(0).max(100000) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const from = data.page * PAGE_SIZE;
    const [stats, gifts, settings] = await Promise.all([
      supabase.rpc("admin_stats"),
      supabase
        .from("gifts")
        .select("id, slug, template_id, sender_name, recipient_name, title, view_count, lock_type, created_at", {
          count: "exact",
        })
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, from + PAGE_SIZE - 1),
      supabase.from("template_settings").select("template_id").eq("is_visible", false),
    ]);
    if (gifts.error) throw new Error("Gagal memuat daftar kado");
    const ids = gifts.data.map((g) => g.id);
    const replyCounts: Record<string, number> = {};
    if (ids.length > 0) {
      const { data: replies } = await supabase.from("gift_replies").select("gift_id").in("gift_id", ids).limit(1000);
      for (const r of replies ?? []) replyCounts[r.gift_id] = (replyCounts[r.gift_id] ?? 0) + 1;
    }
    const s = z
      .object({ gifts: z.number(), views: z.number(), replies: z.number() })
      .catch({ gifts: 0, views: 0, replies: 0 })
      .parse(stats.data);
    return {
      stats: s,
      total: gifts.count ?? 0,
      pageSize: PAGE_SIZE,
      hiddenTemplates: (settings.data ?? []).map((r) => r.template_id),
      gifts: gifts.data.map((g) => ({
        id: g.id,
        slug: g.slug,
        templateId: g.template_id,
        senderName: g.sender_name,
        recipientName: g.recipient_name,
        title: g.title,
        viewCount: g.view_count,
        locked: g.lock_type !== "none",
        createdAt: g.created_at,
        replyCount: replyCounts[g.id] ?? 0,
      })),
    };
  });

export const adminGiftReplies = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ giftId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("gift_replies")
      .select("id, sender_name, message, created_at")
      .eq("gift_id", data.giftId)
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error("Gagal memuat balasan");
    return rows.map((r) => ({ id: r.id, name: r.sender_name, message: r.message, createdAt: r.created_at }));
  });

export const adminDeleteGift = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ giftId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    // RLS: hanya admin yang bisa membaca & menghapus baris ini.
    const { data: row, error } = await context.supabase
      .from("gifts")
      .delete()
      .eq("id", data.giftId)
      .select("photos")
      .maybeSingle();
    if (error || !row) throw new Error("Gagal menghapus kado");
    const paths = z.array(z.object({ path: z.string() })).catch([]).parse(row.photos).map((p) => p.path);
    if (paths.length > 0) {
      const supabase = await db();
      await supabase.storage.from(BUCKET).remove(paths);
    }
    return { ok: true };
  });

export const adminSetTemplateVisible = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({ templateId: z.string().refine((v) => TEMPLATE_IDS.includes(v)), visible: z.boolean() })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("template_settings")
      .upsert({ template_id: data.templateId, is_visible: data.visible, updated_at: new Date().toISOString() });
    if (error) throw new Error("Gagal menyimpan pengaturan template");
    return { ok: true };
  });
