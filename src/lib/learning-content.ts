export type LearningTheme = {
  slug: string;
  title: string;
  excerpt: string;
  order: number;
  icon: "compass" | "sparkles" | "heart" | "users" | "target";
  content: string;
};

export const LEARNING_THEMES: LearningTheme[] = [
  {
    slug: "mengenal-diri-sendiri",
    title: "Mengenal Diri Sendiri",
    order: 1,
    icon: "compass",
    excerpt:
      "Langkah awal untuk memahami karakter, nilai, minat, dan hal yang membuatmu bersemangat.",
    content: `## Pengantar
Mengenal diri adalah perjalanan seumur hidup. Semakin kamu memahami dirimu, semakin mudah memilih langkah yang sesuai dengan kebutuhan dan nilai-nilaimu.

## Poin penting
- Setiap orang memiliki kekuatan dan keterbatasan. Keduanya bagian dari dirimu.
- Mengenal diri bukan berarti menilai diri secara berlebihan, tetapi mengamati dengan jujur.
- Minat bisa berubah seiring pengalaman. Tidak apa-apa untuk terus mencoba.

## Contoh penerapan
- Menuliskan tiga hal yang membuatmu bersemangat minggu ini.
- Meminta satu masukan dari orang yang kamu percaya tentang kekuatanmu.
- Mencatat kegiatan yang membuatmu merasa berenergi dan yang menguras energi.

## Aktivitas sederhana
Ambil waktu 10 menit. Jawab tiga pertanyaan ini di jurnal:
1. Apa yang paling mencuri perhatianku belakangan ini?
2. Kapan aku merasa paling menjadi diriku sendiri?
3. Nilai apa yang tidak ingin aku tinggalkan?

> Materi ini adalah pengantar. Bagian akan dilengkapi dengan latihan dan contoh yang lebih kaya.`,
  },
  {
    slug: "percaya-diri",
    title: "Percaya Diri",
    order: 2,
    icon: "sparkles",
    excerpt:
      "Membangun kepercayaan diri yang sehat lewat pemahaman, latihan kecil, dan penerimaan diri.",
    content: `## Pengantar
Percaya diri bukan berarti selalu berani tanpa rasa takut. Percaya diri adalah kemampuan tetap melangkah meski ada rasa ragu.

## Poin penting
- Kepercayaan diri tumbuh dari pengalaman kecil yang berhasil.
- Membandingkan diri dengan orang lain terus-menerus dapat menguras energi.
- Tubuh dan pikiran saling memengaruhi: postur, napas, dan cara bicara dapat membantu.

## Contoh penerapan
- Mulai percakapan singkat dengan satu orang baru.
- Menyampaikan pendapat satu kali dalam diskusi.
- Mencatat satu keberhasilan kecil setiap hari.

## Aktivitas sederhana
Tulis tiga kalimat:
1. Satu hal yang sudah berhasil aku lakukan.
2. Satu hal yang ingin aku coba meskipun belum percaya diri.
3. Satu langkah kecil yang bisa aku lakukan hari ini.

> Materi ini adalah pengantar. Akan dilengkapi dengan latihan bertahap.`,
  },
  {
    slug: "kecerdasan-emosional",
    title: "Kecerdasan Emosional",
    order: 3,
    icon: "heart",
    excerpt:
      "Mengenali, memahami, dan mengelola emosi agar tidak mengambil keputusan saat emosi memuncak.",
    content: `## Pengantar
Emosi memberi informasi tentang apa yang penting bagi kita. Kecerdasan emosional membantu kita membaca informasi itu tanpa dikendalikan.

## Poin penting
- Menamai emosi dapat menurunkan intensitasnya.
- Emosi tidak salah; yang bisa diubah adalah cara kita merespons.
- Jeda beberapa detik sebelum bereaksi sering menyelamatkan hubungan.

## Contoh penerapan
- Berhenti dan menarik napas sebelum membalas pesan yang membuat kesal.
- Menulis "aku merasa ... karena ..." alih-alih langsung menyalahkan.
- Bertanya pada diri: apa yang sebenarnya aku butuhkan sekarang?

## Aktivitas sederhana
Catat satu emosi yang paling kuat hari ini. Lalu jawab:
1. Peristiwa apa yang memicunya?
2. Apa yang aku butuhkan saat itu?
3. Apa respons yang lebih baik untuk dicoba besok?

> Materi ini adalah pengantar, bukan diagnosis. Jika emosi terasa berat berkepanjangan, pertimbangkan bantuan profesional.`,
  },
  {
    slug: "komunikasi-dan-sosial",
    title: "Komunikasi dan Sosial",
    order: 4,
    icon: "users",
    excerpt:
      "Mendengar aktif, menyampaikan kebutuhan, dan membangun hubungan yang saling menghargai.",
    content: `## Pengantar
Komunikasi yang baik bukan hanya soal berbicara lancar, tetapi soal membuat orang lain merasa didengar dan dipahami.

## Poin penting
- Mendengar aktif berarti hadir dan tidak menyiapkan jawaban saat orang lain bicara.
- Gunakan kalimat "aku" untuk menyampaikan kebutuhan tanpa menyerang.
- Batasan diri yang jelas membuat hubungan lebih sehat.

## Contoh penerapan
- Mengulang inti ucapan lawan bicara sebelum menanggapi.
- Bertanya "boleh aku jelaskan sudut pandangku?" saat terjadi perbedaan.
- Menolak dengan sopan ketika memang tidak sanggup.

## Aktivitas sederhana
Pilih satu percakapan hari ini. Setelah itu, tulis:
1. Apa yang benar-benar ingin disampaikan lawan bicara?
2. Apakah aku sudah mendengarkan sepenuhnya?
3. Apa satu hal yang bisa aku perbaiki?

> Materi ini adalah pengantar dan akan dilengkapi contoh percakapan.`,
  },
  {
    slug: "manajemen-diri",
    title: "Manajemen Diri",
    order: 5,
    icon: "target",
    excerpt:
      "Mengatur waktu, energi, dan kebiasaan kecil agar tujuan terasa lebih mungkin dicapai.",
    content: `## Pengantar
Manajemen diri bukan tentang menjadi sibuk, tetapi tentang mengarahkan waktu dan energi ke hal yang penting.

## Poin penting
- Tujuan besar lebih mudah dicapai jika dipecah menjadi langkah kecil.
- Kebiasaan terbentuk dari pengulangan, bukan dari motivasi sesaat.
- Istirahat adalah bagian dari produktivitas, bukan lawannya.

## Contoh penerapan
- Menentukan satu prioritas utama setiap pagi.
- Mengatur waktu fokus 25 menit tanpa gangguan.
- Menyiapkan lingkungan yang memudahkan kebiasaan baik.

## Aktivitas sederhana
Tulis satu tujuan mingguan. Pecah menjadi tiga langkah kecil yang bisa diselesaikan dalam 15 menit.

> Materi ini adalah pengantar. Akan dilengkapi template perencanaan dan evaluasi.`,
  },
];

export type ExplorationTheme = {
  key: string;
  title: string;
  description: string;
  prompts: string[];
};

export const EXPLORATION_THEMES: ExplorationTheme[] = [
  {
    key: "karakteristik",
    title: "Karakteristik Diri",
    description: "Mengenali pola sikap dan cara kamu merespons situasi.",
    prompts: [
      "Apa tiga sifat yang paling menggambarkan dirimu akhir-akhir ini?",
      "Dalam situasi seperti apa kamu merasa paling nyaman menjadi diri sendiri?",
      "Masukan apa dari orang lain yang pernah membuatmu sadar tentang dirimu?",
    ],
  },
  {
    key: "minat",
    title: "Minat & Potensi",
    description: "Menemukan hal yang menarik perhatian dan energi.",
    prompts: [
      "Kegiatan apa yang membuatmu lupa waktu?",
      "Keterampilan apa yang ingin kamu dalami jika punya waktu lebih?",
      "Apa yang sering orang minta bantuan kepadamu?",
    ],
  },
  {
    key: "kebiasaan",
    title: "Kebiasaan",
    description: "Melihat kebiasaan yang membantu dan yang menghambat.",
    prompts: [
      "Kebiasaan kecil apa yang membuat harimu lebih baik?",
      "Kebiasaan apa yang ingin kamu kurangi?",
      "Apa pemicu kebiasaan tersebut muncul?",
    ],
  },
  {
    key: "kepercayaan",
    title: "Kepercayaan Diri",
    description: "Memetakan situasi yang membuatmu ragu dan langkah untuk mengatasinya.",
    prompts: [
      "Situasi apa yang paling sering membuatmu ragu?",
      "Apa yang kamu katakan pada dirimu saat merasa tidak cukup baik?",
      "Satu langkah kecil apa yang bisa membantumu lebih percaya diri?",
    ],
  },
  {
    key: "emosi",
    title: "Pengelolaan Emosi",
    description: "Mengenali emosi dan kebutuhan di baliknya.",
    prompts: [
      "Emosi apa yang paling sering muncul belakangan ini?",
      "Apa yang biasanya kamu lakukan saat emosi itu muncul?",
      "Apa kebutuhan yang mungkin belum terpenuhi saat itu?",
    ],
  },
  {
    key: "sosial",
    title: "Kemampuan Sosial",
    description: "Merefleksikan cara membangun dan menjaga hubungan.",
    prompts: [
      "Hubungan seperti apa yang membuatmu merasa aman?",
      "Apa tantangan terbesarmu dalam berkomunikasi dengan orang lain?",
      "Apa satu hal yang ingin kamu perbaiki dalam cara mendengarkan?",
    ],
  },
];

export function getLearningTheme(slug: string) {
  return LEARNING_THEMES.find((theme) => theme.slug === slug) ?? null;
}

export function getExplorationTheme(key: string) {
  return EXPLORATION_THEMES.find((theme) => theme.key === key) ?? null;
}
