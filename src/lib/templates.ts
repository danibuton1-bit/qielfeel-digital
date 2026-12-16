export const THEMES = [
  { id: "lilac", name: "Lilac Mimpi" },
  { id: "rose", name: "Mawar Senja" },
  { id: "night", name: "Malam Bintang" },
  { id: "sage", name: "Daun Pagi" },
  { id: "sunset", name: "Jingga Sore" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];
export const THEME_IDS = THEMES.map((t) => t.id) as [ThemeId, ...ThemeId[]];

export type PhotoStyle = "scrapbook" | "polaroid" | "frame" | "plain";

export type GiftTemplate = {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  theme: ThemeId;
  photoStyle: PhotoStyle;
  introHint: string;
  features: string[];
  sample: { title: string; message: string; closing: string };
};

export const TEMPLATES: GiftTemplate[] = [
  {
    id: "buku-kenangan",
    name: "Buku Kenangan",
    category: "Anniversary",
    tagline: "Scrapbook kecil berisi cerita kalian.",
    description: "Sampul buku yang dibuka pelan-pelan, lalu foto kenangan ditempel seperti scrapbook.",
    theme: "rose",
    photoStyle: "scrapbook",
    introHint: "Ketuk bukunya untuk membuka",
    features: ["Sampul buku terbuka", "Foto gaya scrapbook", "Buket penutup"],
    sample: {
      title: "Setahun yang rasanya sebentar",
      message:
        "Hai sayang,\n\nNggak kerasa ya, udah setahun kita jalan bareng. Dari yang awalnya malu-malu, sekarang kamu jadi orang pertama yang aku cari tiap ada cerita.\n\nMakasih udah sabar, udah lucu, udah jadi rumah. Semoga halaman berikutnya masih kita tulis berdua.",
      closing: "Happy anniversary. Aku sayang kamu, hari ini dan seterusnya.",
    },
  },
  {
    id: "kue-harapan",
    name: "Kue Harapan",
    category: "Ulang Tahun",
    tagline: "Tiup lilinnya, baru buka suratnya.",
    description: "Kue ulang tahun dengan lilin yang bisa ditiup satu per satu, disambut hujan konfeti.",
    theme: "sunset",
    photoStyle: "polaroid",
    introHint: "Ketuk tiap lilin untuk meniupnya",
    features: ["Lilin bisa ditiup", "Hujan konfeti", "Foto polaroid"],
    sample: {
      title: "Selamat ulang tahun!",
      message:
        "Hari ini dunia lagi ngerayain orang favoritku.\n\nSemoga tahun ini kamu lebih banyak ketawa, lebih sering dipeluk, dan semua doa yang kamu simpan diam-diam pelan-pelan dikabulkan.\n\nJangan lupa makan kue yang banyak ya.",
      closing: "Panjang umur, sehat selalu, bahagia terus.",
    },
  },
  {
    id: "surat-bintang",
    name: "Surat Bintang",
    category: "Nembak",
    tagline: "Surat bersegel dengan satu pertanyaan penting.",
    description: "Amplop bersegel yang dibuka sendiri oleh dia, ditutup dengan pertanyaan yang bikin deg-degan.",
    theme: "lilac",
    photoStyle: "plain",
    introHint: "Ketuk segelnya untuk membuka surat",
    features: ["Amplop bersegel", "Pertanyaan “mau nggak?”", "Tombol yang malu-malu"],
    sample: {
      title: "Ada yang mau aku bilang",
      message:
        "Aku udah lama nyimpen ini.\n\nTiap ngobrol sama kamu, waktu rasanya jalan lebih cepat. Aku suka cara kamu ketawa, cara kamu cerita, bahkan cara kamu marah-marah kecil.\n\nAku nggak mau cuma jadi teman yang kebetulan lewat.",
      closing: "Jadi… kamu mau nggak jadi pacarku?",
    },
  },
  {
    id: "hati-ditambal",
    name: "Hati yang Ditambal",
    category: "Minta Maaf",
    tagline: "Tempel plesternya, dengar maafnya.",
    description: "Hati yang retak disatukan lagi dengan plester kecil sebelum pesan maafmu muncul.",
    theme: "rose",
    photoStyle: "plain",
    introHint: "Ketuk hatinya untuk menempel plester",
    features: ["Hati retak yang menyatu", "Pesan tulus", "Buket permintaan maaf"],
    sample: {
      title: "Maaf ya…",
      message:
        "Aku tahu kemarin aku salah, dan aku nggak mau cari-cari alasan.\n\nAku cuma mau kamu tahu: aku nyesel udah bikin kamu sedih. Kamu berhak didengerin, bukan dibantah.\n\nKalau kamu masih butuh waktu, aku tunggu.",
      closing: "Aku minta maaf. Boleh kita mulai pelan-pelan lagi?",
    },
  },
  {
    id: "langit-sama",
    name: "Langit yang Sama",
    category: "LDR",
    tagline: "Jauh di peta, dekat di langit.",
    description: "Sambungkan bintang-bintang jadi satu rasi yang menghubungkan dua kota kalian.",
    theme: "night",
    photoStyle: "frame",
    introHint: "Ketuk bintang sesuai urutan angkanya",
    features: ["Rasi bintang interaktif", "Tema malam", "Bingkai foto galeri"],
    sample: {
      title: "Dari kota yang jauh",
      message:
        "Jam di tempat kita beda, tapi langitnya masih sama.\n\nTiap malam aku lihat ke atas dan mikir, mungkin kamu juga lagi lihat bintang yang sama. Kangen itu berat, tapi aku lebih milih kangen kamu daripada nggak punya kamu.\n\nSebentar lagi kita ketemu.",
      closing: "Sampai jaraknya tinggal sejengkal.",
    },
  },
  {
    id: "toga-bunga",
    name: "Toga & Bunga",
    category: "Wisuda",
    tagline: "Pindahkan talinya, rayakan lulusnya.",
    description: "Tali toga dipindah dari kiri ke kanan, lalu topinya dilempar ke udara.",
    theme: "sage",
    photoStyle: "frame",
    introHint: "Ketuk toga untuk memindahkan talinya",
    features: ["Pindah tali toga", "Lempar topi", "Bingkai foto wisuda"],
    sample: {
      title: "Akhirnya lulus juga!",
      message:
        "Selamat ya, sarjana!\n\nAku tahu perjalanannya nggak gampang: begadang, revisi, nangis dikit, bangkit lagi. Hari ini semua itu kebayar.\n\nBangga banget sama kamu. Langkah berikutnya pasti lebih seru.",
      closing: "Selamat wisuda. Dunia udah nungguin kamu.",
    },
  },
  {
    id: "polaroid-sahabat",
    name: "Polaroid Sahabat",
    category: "Sahabat",
    tagline: "Jepret, cetak, kenang.",
    description: "Kamera yang memotret dan mencetak polaroid berisi kenangan bareng sahabat.",
    theme: "sunset",
    photoStyle: "polaroid",
    introHint: "Ketuk tombol kameranya",
    features: ["Kamera dengan kilat", "Dinding polaroid", "Pesan untuk sahabat"],
    sample: {
      title: "Buat sahabat paling rese",
      message:
        "Hei kamu.\n\nMakasih udah jadi orang yang tahu semua cerita memalukanku dan tetap mau temenan. Makasih buat tawa jam dua pagi, buat nemenin pas lagi berantakan.\n\nNggak semua orang seberuntung aku punya kamu.",
      closing: "Sampai tua kita tetap rese bareng ya.",
    },
  },
  {
    id: "botol-rindu",
    name: "Botol Rindu",
    category: "Kangen",
    tagline: "Pesan dalam botol yang akhirnya sampai.",
    description: "Botol kecil terapung di ombak. Buka tutupnya, dan gulungan surat rindumu keluar.",
    theme: "lilac",
    photoStyle: "scrapbook",
    introHint: "Ketuk botolnya untuk membuka tutup",
    features: ["Botol terapung", "Gulungan surat", "Foto kenangan"],
    sample: {
      title: "Lagi kangen",
      message:
        "Nggak ada alasan khusus sih.\n\nAku cuma lagi ingat kamu, terus senyum-senyum sendiri. Ingat obrolan kita yang ngalor-ngidul, ingat kamu yang selalu nanya “udah makan belum?”.\n\nSemoga pesan ini sampai pas kamu lagi butuh dipeluk.",
      closing: "Cepat ketemu ya. Aku kangen.",
    },
  },
  {
    id: "buku-kupu-kupu",
    name: "Buku Kupu-kupu",
    category: "Kenangan",
    tagline: "Buku kecil yang dibalik lembar demi lembar.",
    description: "Buku scrapbook dengan lembaran yang benar-benar dibalik, foto berselotip, dan kupu-kupu yang terbang keluar saat sampulnya dibuka.",
    theme: "lilac",
    photoStyle: "scrapbook",
    introHint: "Ketuk atau usap sampulnya untuk membuka buku",
    features: ["Lembaran bisa dibalik", "Kupu-kupu terbang keluar", "Foto berselotip"],
    sample: {
      title: "Momen kecil kita",
      message:
        "Hai kamu,\n\nAku ngumpulin momen-momen kecil kita di buku ini. Yang kelihatannya sepele, tapi diam-diam jadi bagian favoritku.\n\nKetawa gara-gara hal receh, jalan tanpa tujuan, sampai diam-diaman yang tetap nyaman. Semuanya aku simpan baik-baik.\n\nBalik pelan-pelan ya halamannya. Tiap lembar ada sedikit dari kita.",
      closing: "Makasih udah jadi halaman terbaik di ceritaku.",
    },
  },
];

export const TEMPLATE_IDS = TEMPLATES.map((t) => t.id);

export function getTemplate(id: string): GiftTemplate {
  return TEMPLATES.find((t) => t.id === id) ?? (TEMPLATES[0] as GiftTemplate);
}

/** Template yang tampil ke pengunjung: semua kecuali yang disembunyikan admin. */
export function visibleTemplates(hiddenIds: readonly string[]): GiftTemplate[] {
  return TEMPLATES.filter((t) => !hiddenIds.includes(t.id));
}
