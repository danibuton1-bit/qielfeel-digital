import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { Session } from "@supabase/supabase-js";
import { ExternalLink, Eye, Gift, MessageCircleHeart, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Wordmark } from "@/components/site/SiteHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import {
  adminDeleteGift,
  adminGiftReplies,
  adminOverview,
  adminSetTemplateVisible,
  adminSetupOpen,
  adminStatus,
  claimAdmin,
} from "@/lib/admin.functions";
import { getTemplate, TEMPLATES } from "@/lib/templates";

export const Route = createFileRoute("/ruang-qf-7k2m9x")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Ruang admin — Qielfeell digital" },
      { name: "description", content: "Ruang admin Qielfeell digital." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}

function AdminPage() {
  const session = useSession();
  const queryClient = useQueryClient();
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-dvh bg-secondary/40">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Wordmark />
          {session && (
            <Button variant="outline" className="rounded-full" onClick={signOut}>
              Keluar
            </Button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10">
        {session === undefined ? (
          <p className="text-center text-muted-foreground">Memuat…</p>
        ) : session === null ? (
          <AuthCard />
        ) : (
          <AdminGate userId={session.user.id} />
        )}
      </main>
    </div>
  );
}

function AuthCard() {
  const setupFn = useServerFn(adminSetupOpen);
  const setup = useQuery({ queryKey: ["admin-setup"], queryFn: () => setupFn() });
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [note, setNote] = useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw new Error("Email atau password salah, atau email belum dikonfirmasi.");
        return "";
      }
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.href },
        });
        if (error) throw new Error(error.message);
        return data.session ? "" : "Cek email kamu untuk konfirmasi, lalu masuk di sini.";
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw new Error(error.message);
      return "Kalau email itu terdaftar, link reset password sudah dikirim.";
    },
    onSuccess: (msg) => setNote(msg),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Gagal"),
  });

  const title = mode === "login" ? "Masuk admin" : mode === "signup" ? "Daftar admin pertama" : "Lupa password";
  return (
    <form
      className="shadow-soft mx-auto flex max-w-sm flex-col gap-4 rounded-3xl border border-border bg-card p-8"
      onSubmit={(e) => {
        e.preventDefault();
        setNote("");
        mutation.mutate();
      }}
    >
      <h1 className="font-display text-3xl font-semibold">{title}</h1>
      {mode === "signup" && (
        <p className="text-sm text-muted-foreground">
          Akun pertama yang terdaftar lewat halaman ini menjadi admin. Setelah itu pendaftaran ditutup.
        </p>
      )}
      <div className="grid gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </div>
      {mode !== "forgot" && (
        <div className="grid gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
        </div>
      )}
      {note && <p className="rounded-xl bg-secondary p-3 text-sm">{note}</p>}
      <Button type="submit" disabled={mutation.isPending} className="rounded-full">
        {mutation.isPending ? "Sebentar…" : mode === "login" ? "Masuk" : mode === "signup" ? "Daftar" : "Kirim link reset"}
      </Button>
      <div className="flex flex-wrap justify-between gap-2 text-sm text-primary">
        {mode !== "login" && (
          <button type="button" onClick={() => setMode("login")}>
            Sudah punya akun? Masuk
          </button>
        )}
        {mode === "login" && setup.data?.open && (
          <button type="button" onClick={() => setMode("signup")}>
            Daftar admin pertama
          </button>
        )}
        {mode === "login" && (
          <button type="button" onClick={() => setMode("forgot")}>
            Lupa password?
          </button>
        )}
      </div>
    </form>
  );
}

function AdminGate({ userId }: { userId: string }) {
  const statusFn = useServerFn(adminStatus);
  const claimFn = useServerFn(claimAdmin);
  const status = useQuery({
    queryKey: ["admin-status", userId],
    queryFn: async () => {
      const first = await statusFn();
      if (first.isAdmin) return first;
      const claimed = await claimFn();
      return { isAdmin: claimed.ok };
    },
  });
  if (status.isPending) return <p className="text-center text-muted-foreground">Memeriksa akses…</p>;
  if (!status.data?.isAdmin)
    return (
      <p className="mx-auto max-w-sm rounded-3xl border border-border bg-card p-8 text-center">
        Akun ini bukan admin. Silakan keluar dan masuk dengan akun admin.
      </p>
    );
  return <Dashboard />;
}

function Dashboard() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [repliesFor, setRepliesFor] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null);

  const overviewFn = useServerFn(adminOverview);
  const repliesFn = useServerFn(adminGiftReplies);
  const deleteFn = useServerFn(adminDeleteGift);
  const visibleFn = useServerFn(adminSetTemplateVisible);

  const overview = useQuery({
    queryKey: ["admin-overview", page],
    queryFn: () => overviewFn({ data: { page } }),
    placeholderData: (prev) => prev,
  });
  const replies = useQuery({
    queryKey: ["admin-replies", repliesFor?.id],
    queryFn: () => repliesFn({ data: { giftId: repliesFor?.id ?? "" } }),
    enabled: repliesFor !== null,
  });
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-overview"] }),
      queryClient.invalidateQueries({ queryKey: ["hidden-templates"] }),
    ]);
  const remove = useMutation({
    mutationFn: (giftId: string) => deleteFn({ data: { giftId } }),
    onSuccess: async () => {
      toast.success("Kado dihapus");
      setDeleting(null);
      await refresh();
    },
    onError: () => toast.error("Gagal menghapus kado"),
  });
  const toggle = useMutation({
    mutationFn: (v: { templateId: string; visible: boolean }) => visibleFn({ data: v }),
    onSuccess: refresh,
    onError: () => toast.error("Gagal menyimpan pengaturan template"),
  });

  if (overview.isPending) return <p className="text-center text-muted-foreground">Memuat dashboard…</p>;
  if (overview.isError || !overview.data)
    return <p className="text-center text-destructive">Gagal memuat dashboard. Coba muat ulang halaman.</p>;
  const d = overview.data;
  const pages = Math.max(1, Math.ceil(d.total / d.pageSize));

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-display text-4xl font-semibold">Dashboard admin</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Gift, label: "Total kado", value: d.stats.gifts },
          { icon: Eye, label: "Total dibuka", value: d.stats.views },
          { icon: MessageCircleHeart, label: "Total balasan", value: d.stats.replies },
        ].map((s) => (
          <div key={s.label} className="rounded-3xl border border-border bg-card p-6">
            <s.icon className="size-6 text-primary" />
            <p className="font-display mt-2 text-4xl font-semibold" data-testid={`stat-${s.label}`}>
              {s.value}
            </p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="kado">
        <TabsList>
          <TabsTrigger value="kado">Kado</TabsTrigger>
          <TabsTrigger value="template">Template</TabsTrigger>
        </TabsList>

        <TabsContent value="kado" className="rounded-3xl border border-border bg-card p-2 sm:p-4">
          {d.gifts.length === 0 ? (
            <p className="p-8 text-center text-muted-foreground">Belum ada kado yang dibuat.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Untuk / dari</TableHead>
                  <TableHead>Template</TableHead>
                  <TableHead>Dibuat</TableHead>
                  <TableHead className="text-right">Dibuka</TableHead>
                  <TableHead className="text-right">Balasan</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {d.gifts.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell>
                      <p className="font-semibold">{g.recipientName}</p>
                      <p className="text-xs text-muted-foreground">
                        dari {g.senderName}
                        {g.locked ? " · terkunci" : ""}
                      </p>
                    </TableCell>
                    <TableCell>{getTemplate(g.templateId).name}</TableCell>
                    <TableCell>{new Date(g.createdAt).toLocaleDateString("id-ID")}</TableCell>
                    <TableCell className="text-right">{g.viewCount}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={g.replyCount === 0}
                        onClick={() => setRepliesFor({ id: g.id, name: g.recipientName })}
                      >
                        {g.replyCount}
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="icon" aria-label={`Buka kado untuk ${g.recipientName}`}>
                        <a href={`/k/${g.slug}`} target="_blank" rel="noreferrer">
                          <ExternalLink className="size-4" />
                        </a>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        aria-label={`Hapus kado untuk ${g.recipientName}`}
                        onClick={() => setDeleting({ id: g.id, name: g.recipientName })}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <div className="flex items-center justify-between gap-3 p-3 text-sm">
            <span className="text-muted-foreground">
              Halaman {page + 1} dari {pages}
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
                Sebelumnya
              </Button>
              <Button variant="outline" size="sm" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>
                Berikutnya
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="template" className="rounded-3xl border border-border bg-card p-4">
          <p className="mb-3 text-sm text-muted-foreground">
            Template yang dimatikan tidak tampil di website. Kado yang sudah dibuat dengan template itu tetap bisa dibuka.
          </p>
          <ul className="divide-y divide-border">
            {TEMPLATES.map((t) => {
              const visible = !d.hiddenTemplates.includes(t.id);
              return (
                <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{t.name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {t.category} · {t.tagline}
                    </p>
                  </div>
                  <Switch
                    checked={visible}
                    aria-label={`Tampilkan template ${t.name}`}
                    disabled={toggle.isPending}
                    onCheckedChange={(checked) => toggle.mutate({ templateId: t.id, visible: checked })}
                  />
                </li>
              );
            })}
          </ul>
        </TabsContent>
      </Tabs>

      <Dialog open={repliesFor !== null} onOpenChange={(o) => !o && setRepliesFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Balasan dari {repliesFor?.name}</DialogTitle>
            <DialogDescription>Balasan yang dikirim penerima dari halaman kado.</DialogDescription>
          </DialogHeader>
          <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto">
            {replies.isPending && <li className="text-sm text-muted-foreground">Memuat…</li>}
            {replies.data?.map((r) => (
              <li key={r.id} className="rounded-2xl bg-secondary/70 p-3 text-sm">
                <p className="font-semibold">
                  {r.name || "Tanpa nama"}{" "}
                  <span className="font-normal text-muted-foreground">· {new Date(r.createdAt).toLocaleString("id-ID")}</span>
                </p>
                <p className="mt-1 whitespace-pre-line">{r.message}</p>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus kado untuk {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Link kado, foto, dan semua balasannya ikut terhapus dan tidak bisa dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (deleting) remove.mutate(deleting.id);
              }}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
