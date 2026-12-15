import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { uploadGiftPhoto } from "@/lib/gifts.functions";
import { isValidPin, youtubeId } from "@/lib/gift-utils";
import type { IntroId, LockType } from "@/lib/gift-types";
import { compressImage } from "@/lib/image";
import type { GiftFormValues } from "@/lib/sample";
import { getTemplate, THEMES, type GiftTemplate } from "@/lib/templates";
import { cn } from "@/lib/utils";
import { GiftExperience } from "./GiftExperience";
import { PhoneFrame } from "./PhoneFrame";
import { TemplateArt } from "./TemplateCard";

const STEPS = ["Template & tema", "Isi kado", "Intro & kunci"] as const;
const INTROS: { id: IntroId; label: string; hint: string }[] = [
  { id: "template", label: "Bawaan template", hint: "Animasi khas template yang kamu pilih" },
  { id: "kupu", label: "Kupu-kupu terbang", hint: "Kupu-kupu dilepas sebelum kado terbuka" },
  { id: "none", label: "Tanpa intro", hint: "Langsung ke isi kado" },
];
const LOCKS: { id: LockType; label: string }[] = [
  { id: "none", label: "Tanpa kunci" },
  { id: "pin", label: "PIN angka" },
  { id: "question", label: "Pertanyaan rahasia" },
];
const MAX_PHOTOS = 8;

type Props = {
  initial: GiftFormValues;
  templates: GiftTemplate[];
  submitLabel: string;
  busy: boolean;
  /** Mode ubah: kunci lama tetap dipakai kalau jawaban dikosongkan. */
  hasExistingLock?: boolean;
  onSubmit: (values: GiftFormValues) => void;
};

function chip(active: boolean) {
  return cn(
    "rounded-2xl border px-4 py-3 text-left text-sm transition-colors",
    active ? "border-primary bg-secondary font-semibold text-primary" : "border-border hover:bg-secondary/60",
  );
}

export function GiftForm({ initial, templates, submitLabel, busy, hasExistingLock, onSubmit }: Props) {
  const [v, setV] = useState(initial);
  const [step, setStep] = useState(0);
  const [replay, setReplay] = useState(0);
  const set = <K extends keyof GiftFormValues>(key: K, value: GiftFormValues[K]) =>
    setV((prev) => ({ ...prev, [key]: value }));

  const upload = useServerFn(uploadGiftPhoto);
  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      for (const file of files) {
        const blob = await compressImage(file);
        const form = new FormData();
        form.append("file", new File([blob], "foto.jpg", { type: "image/jpeg" }));
        const { path } = await upload({ data: form });
        const url = URL.createObjectURL(blob);
        setV((prev) =>
          prev.photos.length >= MAX_PHOTOS
            ? prev
            : { ...prev, photos: [...prev.photos, { path, url, caption: "" }] },
        );
      }
    },
    onError: () => toast.error("Ada foto yang gagal diunggah, coba lagi ya"),
  });

  const pickTemplate = (t: GiftTemplate) => {
    const old = getTemplate(v.templateId);
    setV((prev) => ({
      ...prev,
      templateId: t.id,
      theme: t.theme,
      // ganti teks contoh hanya kalau belum diubah pengguna
      title: prev.title === old.sample.title ? t.sample.title : prev.title,
      message: prev.message === old.sample.message ? t.sample.message : prev.message,
      closingMessage: prev.closingMessage === old.sample.closing ? t.sample.closing : prev.closingMessage,
    }));
  };

  const validate = (): string | null => {
    if (v.senderName.trim() === "" || v.recipientName.trim() === "") return "Isi namamu dan nama penerima dulu ya";
    if (v.message.trim() === "") return "Pesannya masih kosong";
    if (v.songUrl.trim() !== "" && !youtubeId(v.songUrl)) return "Link lagu harus dari YouTube";
    if (v.lockType === "question" && v.lockQuestion.trim() === "") return "Tulis pertanyaan rahasianya dulu ya";
    if (v.lockType !== "none") {
      const blankOk = hasExistingLock && initial.lockType === v.lockType;
      if (v.lockAnswer.trim() === "" && !blankOk) return "Isi jawaban kuncinya dulu ya";
      if (v.lockType === "pin" && v.lockAnswer.trim() !== "" && !isValidPin(v.lockAnswer))
        return "PIN harus 4–6 angka";
    }
    return null;
  };

  const submit = () => {
    const problem = validate();
    if (problem) {
      toast.error(problem);
      return;
    }
    onSubmit(v);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <ol className="mb-8 grid grid-cols-3 gap-2">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => setStep(i)}
                aria-current={step === i ? "step" : undefined}
                className={cn(
                  "w-full rounded-2xl border px-3 py-2.5 text-left text-xs sm:text-sm",
                  step === i ? "bg-gradient-brand border-transparent font-semibold text-primary-foreground" : "border-border text-muted-foreground",
                )}
              >
                <span className="block text-[0.65rem] tracking-widest uppercase opacity-80">Langkah {i + 1}</span>
                {s}
              </button>
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="flex flex-col gap-8">
            <fieldset>
              <legend className="mb-3 font-semibold">Pilih template</legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => pickTemplate(t)}
                    aria-pressed={v.templateId === t.id}
                    className={cn(
                      "overflow-hidden rounded-2xl border-2 text-left transition-colors",
                      v.templateId === t.id ? "border-primary" : "border-border hover:border-ring",
                    )}
                  >
                    <TemplateArt template={t} />
                    <span className="block px-3 pt-2 text-[0.7rem] text-muted-foreground">{t.category}</span>
                    <span className="block px-3 pb-3 text-sm font-semibold">{t.name}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-3 font-semibold">Pilih tema warna</legend>
              <div className="flex flex-wrap gap-2">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => set("theme", t.id)}
                    aria-pressed={v.theme === t.id}
                    className={cn(chip(v.theme === t.id), "flex items-center gap-2")}
                  >
                    <span className={`gt-${t.id} flex`}>
                      <span className="size-4 rounded-full border border-border bg-g-bg" />
                      <span className="-ml-1.5 size-4 rounded-full bg-g-accent" />
                    </span>
                    {t.name}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="sender">Namamu</Label>
                <Input id="sender" value={v.senderName} maxLength={40} onChange={(e) => set("senderName", e.target.value)} placeholder="mis. Raka" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="recipient">Nama penerima</Label>
                <Input id="recipient" value={v.recipientName} maxLength={40} onChange={(e) => set("recipientName", e.target.value)} placeholder="mis. Nadia" />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="title">Judul</Label>
              <Input id="title" value={v.title} maxLength={80} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="message">Pesan</Label>
              <Textarea id="message" rows={8} value={v.message} maxLength={3000} onChange={(e) => set("message", e.target.value)} />
              <p className="text-xs text-muted-foreground">Kosongkan satu baris untuk membuat paragraf baru.</p>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="closing">Kalimat penutup (muncul bersama buket)</Label>
              <Input id="closing" value={v.closingMessage} maxLength={300} onChange={(e) => set("closingMessage", e.target.value)} />
            </div>

            <div className="grid gap-2">
              <Label>Foto kenangan ({v.photos.length}/{MAX_PHOTOS})</Label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {v.photos.map((p, i) => (
                  <div key={p.path} className="flex flex-col gap-1.5">
                    <div className="relative">
                      <img src={p.url} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded-xl object-cover" />
                      <button
                        type="button"
                        aria-label={`Hapus foto ${i + 1}`}
                        onClick={() => set("photos", v.photos.filter((x) => x.path !== p.path))}
                        className="absolute top-1.5 right-1.5 rounded-full bg-background/90 p-1.5 text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <Input
                      aria-label={`Keterangan foto ${i + 1}`}
                      placeholder="Keterangan"
                      className="h-8 text-xs"
                      maxLength={80}
                      value={p.caption}
                      onChange={(e) =>
                        set("photos", v.photos.map((x) => (x.path === p.path ? { ...x, caption: e.target.value } : x)))
                      }
                    />
                  </div>
                ))}
                {v.photos.length < MAX_PHOTOS && (
                  <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-xs text-muted-foreground hover:border-ring">
                    <ImagePlus className="size-6" />
                    {uploadMutation.isPending ? "Mengunggah…" : "Tambah foto"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      disabled={uploadMutation.isPending}
                      onChange={(e) => {
                        const files = Array.from(e.target.files ?? []).slice(0, MAX_PHOTOS - v.photos.length);
                        e.target.value = "";
                        if (files.length > 0) uploadMutation.mutate(files);
                      }}
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="song">Lagu (link YouTube, opsional)</Label>
              <Input id="song" value={v.songUrl} maxLength={200} onChange={(e) => set("songUrl", e.target.value)} placeholder="https://youtu.be/…" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-8">
            <fieldset>
              <legend className="mb-3 font-semibold">Intro pembuka</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {INTROS.map((o) => (
                  <button key={o.id} type="button" aria-pressed={v.intro === o.id} onClick={() => set("intro", o.id)} className={chip(v.intro === o.id)}>
                    {o.label}
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">{o.hint}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-3 font-semibold">Kunci kecil</legend>
              <div className="flex flex-wrap gap-2">
                {LOCKS.map((o) => (
                  <button key={o.id} type="button" aria-pressed={v.lockType === o.id} onClick={() => set("lockType", o.id)} className={chip(v.lockType === o.id)}>
                    {o.label}
                  </button>
                ))}
              </div>
              {v.lockType === "question" && (
                <div className="mt-4 grid gap-1.5">
                  <Label htmlFor="lockq">Pertanyaan rahasia</Label>
                  <Input id="lockq" value={v.lockQuestion} maxLength={120} onChange={(e) => set("lockQuestion", e.target.value)} placeholder="mis. Di mana kita pertama ketemu?" />
                </div>
              )}
              {v.lockType !== "none" && (
                <div className="mt-4 grid gap-1.5">
                  <Label htmlFor="locka">{v.lockType === "pin" ? "PIN (4–6 angka)" : "Jawaban"}</Label>
                  <Input
                    id="locka"
                    value={v.lockAnswer}
                    maxLength={60}
                    inputMode={v.lockType === "pin" ? "numeric" : "text"}
                    onChange={(e) => set("lockAnswer", e.target.value)}
                    placeholder={hasExistingLock ? "Kosongkan kalau tidak diubah" : ""}
                  />
                  <p className="text-xs text-muted-foreground">
                    Penerima harus memasukkan ini dulu sebelum kado terbuka. Huruf besar/kecil tidak berpengaruh.
                  </p>
                </div>
              )}
            </fieldset>
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center gap-3">
          {step > 0 && (
            <Button type="button" variant="outline" className="rounded-full" onClick={() => setStep(step - 1)}>
              Kembali
            </Button>
          )}
          {step < 2 && (
            <Button type="button" className="rounded-full" onClick={() => setStep(step + 1)}>
              Lanjut
            </Button>
          )}
          {(step === 2 || hasExistingLock !== undefined) && (
            <Button
              type="button"
              disabled={busy || uploadMutation.isPending}
              onClick={submit}
              className="bg-gradient-brand rounded-full px-6 text-primary-foreground"
            >
              {busy ? "Menyimpan…" : submitLabel}
            </Button>
          )}
        </div>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold">Live preview</p>
          <button type="button" onClick={() => setReplay((r) => r + 1)} className="flex items-center gap-1.5 text-xs text-primary">
            <RotateCcw className="size-3.5" /> Ulangi animasi
          </button>
        </div>
        <PhoneFrame>
          <GiftExperience key={`${v.templateId}-${v.intro}-${replay}`} gift={v} embedded />
        </PhoneFrame>
      </aside>
    </div>
  );
}
