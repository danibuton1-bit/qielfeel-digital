import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteHeader";

export const Route = createFileRoute("/cara-kerja")({
  head: () => ({
    meta: [
      { title: "Cara kerja — Qielfeell digital" },
      { name: "description", content: "Cara membuat kado digital di Qielfeell digital: pilih template, isi kado, bagikan link privat dan QR." },
      { property: "og:title", content: "Cara kerja — Qielfeell digital" },
      { property: "og:description", content: "Tiga langkah bikin kado digital: pilih, isi, bagikan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HowPage,
});

const STEPS = [
  {
    t: "Pilih template dan tema",
    d: "Mulai dari momennya: anniversary, ulang tahun, nembak, minta maaf, LDR, wisuda, sahabat, atau kangen. Lalu pilih tema warna yang paling ‘dia banget’.",
  },
  {
    t: "Isi kadomu sambil lihat hasilnya",
    d: "Tulis nama, pesan, dan kalimat penutup. Tambah sampai 8 foto kenangan dan satu lagu dari YouTube. Live preview di samping langsung berubah. Terakhir, pilih intro pembuka dan kunci kecil (PIN atau pertanyaan rahasia).",
  },
  {
    t: "Bagikan link privat dan QR",
    d: "Kamu dapat satu link privat dan kode QR yang bisa dicetak. Kirim lewat chat atau selipkan di kartu. Kamu juga dapat link kelola untuk mengubah isi kado dan membaca balasan.",
  },
];

const FAQ = [
  { q: "Beneran gratis?", a: "Iya. Setiap link kado gratis." },
  { q: "Perlu daftar akun?", a: "Nggak. Pengirim maupun penerima tidak perlu akun atau aplikasi." },
  { q: "Kadonya bisa diubah setelah dikirim?", a: "Bisa, lewat link kelola yang kamu dapat setelah kado jadi. Simpan link itu baik-baik ya." },
  { q: "Apakah kadonya bisa ditemukan di Google?", a: "Tidak. Halaman kado tidak diindeks mesin pencari dan hanya bisa dibuka lewat link-nya." },
  { q: "Penerima bisa balas?", a: "Bisa. Di akhir kado ada kotak balasan, dan balasannya muncul di halaman kelola kamu." },
];

function HowPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-3xl px-4 pt-14">
        <p className="font-script text-3xl text-primary">Cara kerja</p>
        <h1 className="font-display text-5xl font-semibold">Dari niat jadi kado dalam lima menit</h1>
        <ol className="mt-10 flex flex-col gap-5">
          {STEPS.map((s, i) => (
            <li key={s.t} className="grid grid-cols-[auto_minmax(0,1fr)] gap-5 rounded-3xl border border-border bg-card p-6">
              <span className="font-display text-gradient-brand text-6xl leading-none font-bold">{i + 1}</span>
              <div>
                <h2 className="font-display text-2xl font-semibold">{s.t}</h2>
                <p className="mt-2 text-muted-foreground">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
        <h2 className="font-display mt-16 text-3xl font-semibold">Yang sering ditanya</h2>
        <dl className="mt-5 flex flex-col gap-3">
          {FAQ.map((f) => (
            <div key={f.q} className="rounded-2xl bg-secondary/60 p-5">
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/buat" className="bg-gradient-brand rounded-full px-7 py-3.5 font-semibold text-primary-foreground">
            Buat Kado
          </Link>
          <Link to="/demo" className="rounded-full border border-border px-7 py-3.5 font-semibold text-primary">
            Coba Demo
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
