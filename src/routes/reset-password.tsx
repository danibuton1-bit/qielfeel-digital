import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Atur ulang password — Qielfeell digital" },
      { name: "description", content: "Atur ulang password admin Qielfeell digital." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const mutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error("Link reset tidak valid atau sudah kedaluwarsa. Minta link baru ya.");
    },
    onSuccess: () => setDone(true),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Gagal"),
  });
  return (
    <div className="flex min-h-dvh items-center justify-center bg-secondary/40 px-4">
      <form
        className="shadow-soft flex w-full max-w-sm flex-col gap-4 rounded-3xl border border-border bg-card p-8"
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
      >
        <h1 className="font-display text-3xl font-semibold">Password baru</h1>
        {done ? (
          <p className="rounded-xl bg-secondary p-3 text-sm">
            Password berhasil diganti. Silakan buka lagi link admin kamu untuk masuk.
          </p>
        ) : (
          <>
            <div className="grid gap-1.5">
              <Label htmlFor="password">Password baru</Label>
              <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            </div>
            <Button type="submit" disabled={mutation.isPending} className="rounded-full">
              {mutation.isPending ? "Menyimpan…" : "Simpan password"}
            </Button>
          </>
        )}
      </form>
    </div>
  );
}
