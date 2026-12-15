import { Check, Copy, Printer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ShareCard({ url, recipient }: { url: string; recipient: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  const wa = `https://wa.me/?text=${encodeURIComponent(`Ada kado kecil buat kamu, ${recipient} 💜 Buka di sini ya: ${url}`)}`;
  return (
    <div className="shadow-soft grid gap-6 rounded-3xl border border-border bg-card p-6 sm:grid-cols-[auto_minmax(0,1fr)]">
      <div className="print-area mx-auto flex flex-col items-center gap-2 rounded-2xl bg-white p-4">
        <QRCodeSVG value={url} size={148} fgColor="#4c1d95" />
        <p className="font-script text-xl text-primary">Kado untuk {recipient}</p>
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-3">
        <p className="text-sm font-semibold">Link privat kado</p>
        <p className="truncate rounded-xl bg-secondary px-3 py-2.5 text-sm" data-testid="gift-link">
          {url}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={copy} className="rounded-full">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Tersalin" : "Salin link"}
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <a href={wa} target="_blank" rel="noreferrer">
              Kirim via WhatsApp
            </a>
          </Button>
          <Button type="button" variant="outline" className="rounded-full" onClick={() => window.print()}>
            <Printer className="size-4" /> Cetak QR
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Penerima cukup buka link ini di browser HP. Tanpa aplikasi, tanpa akun.
        </p>
      </div>
    </div>
  );
}
