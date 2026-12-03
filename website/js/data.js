/* =========================================================
   DATA KONTEN RuangTumbuh — Platform Pengembangan Diri
   Tiga pilar: Kenali Diri · Kembangkan Diri · Evaluasi Diri
   Lima tema pembelajaran
   ========================================================= */

/* ---------- 5 Tema / Modul Pembelajaran ---------- */
const MODULES = [
  {
    id: "mengenal-diri",
    title: "Mengenal Diri Sendiri",
    icon: "🌱",
    tint: "rgba(57,119,213,.12)",
    tagline: "Kenali minat, potensi, dan kebiasaan dirimu.",
    description:
      "Langkah pertama untuk bertumbuh adalah memahami siapa dirimu: minat, potensi, kelebihan, kebiasaan, dan nilai yang kamu pegang.",
    duration: "12 menit",
    subtopics: [
      "Mengenali minat",
      "Mengenali potensi dan kelebihan",
      "Memahami kebiasaan diri",
      "Mengenali hal yang ingin dikembangkan",
      "Menentukan nilai pribadi",
    ],
    objectives: [
      "Mengenali minat dan potensi diri secara jujur.",
      "Memahami kebiasaan yang membantu dan yang perlu diperbaiki.",
      "Menentukan satu area diri yang ingin dikembangkan.",
    ],
    content: `
      <h2>Kenapa Mengenal Diri Itu Penting?</h2>
      <p>Mengenal diri berarti memahami apa yang kamu sukai, apa yang membuatmu kuat, dan apa yang masih perlu dilatih. Semakin kamu mengenal dirimu, semakin mudah menentukan tujuan dan mengambil keputusan yang sesuai.</p>

      <h3>Minat, Bakat, dan Potensi</h3>
      <p><strong>Minat</strong> adalah hal yang membuatmu tertarik. <strong>Bakat</strong> adalah kemampuan alami yang lebih mudah kamu kuasai. <strong>Potensi</strong> adalah kemungkinan yang bisa tumbuh bila dilatih.</p>
      <ul>
        <li>Minat bisa berubah seiring pengalaman baru.</li>
        <li>Bakat perlu dilatih agar menjadi keterampilan.</li>
        <li>Potensi tidak selalu terlihat sejak awal — coba dulu, lalu refleksikan.</li>
      </ul>

      <div class="callout">
        <strong>Coba sekarang:</strong> tulis tiga hal yang kamu sukai, tiga hal yang kamu rasa mudah, dan tiga hal yang ingin kamu kuasai. Itu petunjuk awal potensimu.
      </div>

      <h3>Kelebihan dan Kekurangan</h3>
      <p>Setiap orang punya kelebihan dan kekurangan. Mengakuinya bukan berarti merendahkan diri, tetapi menjadi titik awal untuk berkembang.</p>
      <ul>
        <li>Kelebihan adalah hal yang membuatmu menonjol dan nyaman dilakukan.</li>
        <li>Kekurangan adalah hal yang masih bisa dilatih, bukan aib.</li>
        <li>Fokus mengembangkan kelebihan sambil memperbaiki kekurangan sedikit demi sedikit.</li>
      </ul>

      <h3>Kebiasaan dan Nilai Pribadi</h3>
      <p>Kebiasaan kecil membentuk siapa dirimu. Nilai pribadi adalah prinsip yang kamu pegang, misalnya jujur, disiplin, atau menghargai orang lain. Menentukan nilai membantu kamu bertindak konsisten.</p>

      <h3>Contoh Kasus</h3>
      <p>Rani merasa minder karena nilainya tidak sebaik teman-temannya. Namun ia menyadari bahwa ia mudah bergaul dan dipercaya teman. Ia mulai aktif di kegiatan kelas dan menjadi penghubung antar siswa. Kelebihan sosialnya berkembang menjadi kepercayaan diri.</p>

      <div class="callout warn">
        <strong>Ingat:</strong> mengenal diri bukan untuk memberi label permanen, melainkan untuk memahami dan terus berkembang.
      </div>
    `,
    reflection:
      "Sebutkan satu kelebihan yang kamu sadari dari dirimu. Bagaimana kamu bisa mengembangkannya minggu ini?",
    quiz: [
      {
        q: "Sikap yang tepat terhadap kekurangan diri adalah...",
        options: [
          "Menyalahkan diri terus-menerus",
          "Mengakui dan berlatih memperbaikinya",
          "Menyembunyikannya dari semua orang",
          "Membandingkan diri dengan orang lain",
        ],
        answer: 1,
        explain: "Mengakui kekurangan lalu berlatih memperbaikinya adalah cara sehat untuk berkembang.",
      },
      {
        q: "Perbedaan minat dan bakat yang paling tepat adalah...",
        options: [
          "Minat adalah ketertarikan, bakat adalah kemampuan alami",
          "Minat dan bakat selalu sama",
          "Bakat hanya dimiliki orang tertentu",
          "Minat tidak bisa berubah",
        ],
        answer: 0,
        explain: "Minat adalah rasa tertarik, sedangkan bakat adalah kemampuan alami yang lebih mudah dikuasai.",
      },
      {
        q: "Nilai pribadi yang baik sebaiknya...",
        options: [
          "Diubah setiap hari",
          "Dipegang konsisten dalam tindakan",
          "Hanya ditulis tanpa diterapkan",
          "Mengikuti apa pun yang populer",
        ],
        answer: 1,
        explain: "Nilai pribadi bermanfaat bila dipegang konsisten sehingga tindakanmu selaras dengan prinsipmu.",
      },
    ],
  },
  {
    id: "percaya-diri",
    title: "Percaya Diri",
    icon: "🌟",
    tint: "rgba(128,103,217,.14)",
    tagline: "Berani tampil, menghargai diri, dan menyampaikan pendapat.",
    description:
      "Percaya diri bukan berarti merasa sempurna, melainkan berani mencoba, menghargai diri sendiri, dan menyampaikan pendapat dengan sopan.",
    duration: "12 menit",
    subtopics: [
      "Membangun keberanian",
      "Menghargai diri sendiri",
      "Mengatasi rasa kurang percaya diri",
      "Berani menyampaikan pendapat",
    ],
    objectives: [
      "Memahami bahwa percaya diri bisa dilatih.",
      "Mengenali kebiasaan yang menurunkan rasa percaya diri.",
      "Mencoba satu langkah kecil untuk lebih berani.",
    ],
    content: `
      <h2>Apa Itu Percaya Diri?</h2>
      <p>Percaya diri adalah keyakinan bahwa kamu mampu mencoba dan belajar, bukan keyakinan bahwa kamu selalu benar. Orang yang percaya diri tetap merasa gugup, tetapi tidak membiarkan rasa gugup menghentikannya.</p>

      <h3>Menghargai Diri Sendiri</h3>
      <p>Menghargai diri berarti memperlakukan diri dengan adil, seperti kamu memperlakukan teman baik. Hindari berbicara pada diri sendiri dengan kata-kata yang merendahkan.</p>
      <ul>
        <li>Akui usaha yang sudah kamu lakukan, bukan hanya hasilnya.</li>
        <li>Bandingkan dirimu dengan versi dirimu kemarin, bukan dengan orang lain.</li>
        <li>Terima pujian dan kritik dengan tenang.</li>
      </ul>

      <h3>Mengatasi Rasa Kurang Percaya Diri</h3>
      <p>Rasa kurang percaya diri sering muncul karena takut dinilai. Cara melatihnya adalah dengan langkah kecil yang berulang.</p>
      <ul>
        <li>Mulai dari hal kecil: bertanya di kelas, menyapa lebih dulu, atau menyampaikan satu pendapat.</li>
        <li>Siapkan diri: latihan singkat membuatmu lebih tenang.</li>
        <li>Terima bahwa tidak semua orang harus setuju denganmu.</li>
      </ul>

      <div class="callout">
        <strong>Latihan:</strong> tulis satu hal yang ingin kamu coba minggu ini meskipun terasa menegangkan. Lalu pecah menjadi langkah paling kecil yang bisa kamu lakukan hari ini.
      </div>

      <h3>Berani Menyampaikan Pendapat</h3>
      <p>Menyampaikan pendapat bukan berarti harus selalu benar. Gunakan kalimat "menurut saya" dan sertakan alasan. Berbeda pendapat itu wajar selama tetap sopan.</p>

      <h3>Contoh Kasus</h3>
      <p>Dita selalu diam saat diskusi karena takut salah. Ia mulai berlatih menuliskan pendapatnya sebelum diskusi, lalu membacanya dengan tenang. Lama-kelamaan ia lebih berani berbicara dan ide-idenya dihargai teman.</p>

      <div class="callout warn">
        <strong>Ingat:</strong> percaya diri tumbuh dari keberanian mencoba, bukan dari menunggu sampai merasa sempurna.
      </div>
    `,
    reflection:
      "Apa satu hal yang selama ini kamu hindari karena kurang percaya diri? Langkah kecil apa yang bisa kamu coba?",
    quiz: [
      {
        q: "Percaya diri yang sehat berarti...",
        options: [
          "Merasa selalu benar dan sempurna",
          "Berani mencoba dan belajar dari hasilnya",
          "Tidak pernah merasa gugup",
          "Menghindari semua penilaian orang",
        ],
        answer: 1,
        explain: "Percaya diri adalah keberanian mencoba dan belajar, bukan merasa sempurna.",
      },
      {
        q: "Cara sehat menghadapi rasa gugup sebelum tampil adalah...",
        options: [
          "Membatalkan niat dan menghindar",
          "Menyiapkan diri dan menarik napas dengan tenang",
          "Menyalahkan diri sendiri",
          "Membandingkan diri dengan yang paling mahir",
        ],
        answer: 1,
        explain: "Persiapan dan mengatur napas membantu menenangkan diri sebelum tampil.",
      },
      {
        q: "Saat berbeda pendapat, sikap yang tepat adalah...",
        options: [
          "Menyampaikan dengan sopan disertai alasan",
          "Memaksa orang lain setuju",
          "Diam dan menyimpan kesal",
          "Menyerang pribadi orang lain",
        ],
        answer: 0,
        explain: "Menyampaikan pendapat dengan sopan dan beralasan menjaga hubungan tetap baik.",
      },
    ],
  },
  {
    id: "kecerdasan-emosional",
    title: "Kecerdasan Emosional",
    icon: "💗",
    tint: "rgba(217,91,87,.12)",
    tagline: "Kenali dan kelola emosi dengan lebih sehat.",
    description:
      "Kecerdasan emosional adalah kemampuan mengenali, memahami, dan mengelola emosi diri serta memahami perasaan orang lain.",
    duration: "13 menit",
    subtopics: [
      "Mengenali emosi",
      "Mengelola emosi",
      "Menghadapi stres sehari-hari",
      "Mengembangkan empati",
    ],
    objectives: [
      "Mengenali berbagai emosi yang dirasakan.",
      "Mengelola emosi dan stres dengan cara sehat.",
      "Menumbuhkan empati terhadap orang lain.",
    ],
    content: `
      <h2>Mengenali Emosi</h2>
      <p>Emosi adalah reaksi alami terhadap situasi. Tidak ada emosi yang "salah". Yang penting adalah bagaimana kamu meresponsnya. Langkah pertama adalah memberi nama pada emosi: senang, sedih, marah, takut, kecewa, atau cemas.</p>

      <h3>Mengelola Emosi</h3>
      <p>Saat emosi memuncak, tubuh bereaksi cepat. Cobalah jeda: tarik napas dalam, hitung sampai sepuluh, lalu bicara dengan tenang. Menunda respons beberapa saat dapat mencegah keputusan yang disesali.</p>
      <ul>
        <li>Beri nama pada perasaanmu.</li>
        <li>Pindahkan perhatian sebentar dengan aktivitas menenangkan.</li>
        <li>Setelah tenang, baru bicarakan masalahnya.</li>
      </ul>

      <h3>Menghadapi Stres Sehari-hari</h3>
      <p>Stres tidak selalu buruk; sedikit tekanan bisa membantu fokus. Namun stres yang menumpuk perlu dikelola: atur waktu, bergerak, tidur cukup, dan ceritakan pada orang yang dipercaya.</p>

      <h3>Empati</h3>
      <p>Empati adalah kemampuan memahami perasaan orang lain. Dengarkan tanpa langsung menghakimi, dan coba bayangkan posisi mereka.</p>

      <h3>Contoh Kasus</h3>
      <p>Budi gagal masuk tim futsal. Awalnya ia marah dan menyalahkan pelatih. Setelah menenangkan diri, ia bertanya apa yang perlu diperbaiki, lalu berlatih lebih giat. Kegagalan menjadi bahan bakar perkembangannya.</p>

      <div class="callout">
        <strong>Latihan:</strong> saat emosi memuncak, beri nama perasaanmu dan tanyakan, "Apa yang sebenarnya kubutuhkan saat ini?"
      </div>
    `,
    reflection:
      "Kapan terakhir kali kamu merasa marah atau kecewa? Apa yang kamu lakukan, dan apa yang akan kamu lakukan berbeda lain kali?",
    quiz: [
      {
        q: "Cara sehat mengelola kemarahan adalah...",
        options: [
          "Melampiaskan pada orang lain",
          "Menarik napas dan menenangkan diri sebelum merespons",
          "Memendam tanpa pernah mengakui",
          "Menyalahkan semua orang",
        ],
        answer: 1,
        explain: "Menarik napas dan memberi jeda membantu merespons dengan lebih tenang dan bijak.",
      },
      {
        q: "Empati berarti...",
        options: [
          "Selalu setuju dengan orang lain",
          "Memahami dan menghargai perasaan orang lain",
          "Mengabaikan perasaan sendiri",
          "Menghindari semua konflik",
        ],
        answer: 1,
        explain: "Empati adalah memahami perasaan orang lain tanpa harus selalu setuju.",
      },
      {
        q: "Sikap sehat menghadapi kegagalan adalah...",
        options: [
          "Menyerah dan berhenti mencoba",
          "Menyalahkan diri selamanya",
          "Menjadikannya pelajaran untuk memperbaiki diri",
          "Pura-pura tidak pernah gagal",
        ],
        answer: 2,
        explain: "Kegagalan bisa menjadi pelajaran berharga untuk memperbaiki diri dan mencoba lagi.",
      },
    ],
  },
  {
    id: "komunikasi-sosial",
    title: "Komunikasi dan Sosial",
    icon: "💬",
    tint: "rgba(57,168,121,.14)",
    tagline: "Bicara dengan percaya diri, bangun hubungan positif.",
    description:
      "Keterampilan komunikasi dan sosial membantumu menyampaikan pendapat, bekerja sama, dan membangun hubungan yang sehat.",
    duration: "12 menit",
    subtopics: [
      "Komunikasi efektif",
      "Kerja sama",
      "Hubungan sosial",
      "Menghargai perbedaan",
    ],
    objectives: [
      "Berkomunikasi secara jelas dan mendengarkan dengan baik.",
      "Bekerja sama dan menghargai perbedaan.",
      "Mengatasi konflik secara sehat.",
    ],
    content: `
      <h2>Komunikasi Efektif</h2>
      <p>Komunikasi bukan hanya tentang berbicara, tetapi juga mendengarkan. Komunikasi efektif melibatkan pesan yang jelas, mendengarkan aktif, dan sikap saling menghargai.</p>
      <ul>
        <li>Sampaikan inti pesan dengan singkat dan jelas.</li>
        <li>Dengarkan sampai selesai sebelum menanggapi.</li>
        <li>Perhatikan bahasa tubuh dan nada bicara.</li>
      </ul>

      <h3>Kerja Sama dan Menghargai Perbedaan</h3>
      <p>Dalam tim, setiap orang punya kekuatan berbeda. Membagi tugas sesuai kemampuan dan menghargai perbedaan membuat tim lebih kuat.</p>

      <h3>Membangun Hubungan Sosial yang Sehat</h3>
      <p>Hubungan yang sehat dibangun dari saling menghargai, komunikasi terbuka, dan batasan yang jelas. Kamu boleh berkata tidak tanpa harus merasa bersalah.</p>

      <h3>Mengatasi Konflik</h3>
      <p>Konflik bukan hal buruk bila diselesaikan dengan baik. Fokus pada masalah, bukan menyerang pribadi. Cari solusi yang menguntungkan bersama.</p>

      <h3>Contoh Kasus</h3>
      <p>Saat diskusi kelompok, Sinta tidak setuju dengan ide ketua. Alih-alih diam atau marah, ia berkata, "Menurut saya, ide ini bisa lebih baik jika...". Diskusi berjalan lancar dan hasilnya lebih baik.</p>

      <div class="callout">
        <strong>Tips:</strong> gunakan "aku" daripada "kamu selalu", misalnya "Aku merasa kurang nyaman" lebih baik daripada "Kamu selalu salah".
      </div>
    `,
    reflection:
      "Ceritakan satu situasi ketika kamu berhasil menyampaikan pendapat atau menyelesaikan konflik. Apa yang membuatnya berhasil?",
    quiz: [
      {
        q: "Komunikasi efektif paling utama membutuhkan...",
        options: [
          "Berbicara paling banyak",
          "Mendengarkan dan menyampaikan pesan dengan jelas",
          "Selalu mengalah",
          "Berdebat keras",
        ],
        answer: 1,
        explain: "Komunikasi efektif menggabungkan penyampaian pesan yang jelas dan mendengarkan aktif.",
      },
      {
        q: "Cara sehat menyampaikan ketidaksetujuan adalah...",
        options: [
          "Menyerang pribadi orang lain",
          "Menggunakan kalimat sopan disertai alasan",
          "Diam dan menyimpan dendam",
          "Menyebarkan keburukan orang",
        ],
        answer: 1,
        explain: "Menyampaikan ketidaksetujuan dengan sopan dan beralasan menjaga hubungan tetap baik.",
      },
      {
        q: "Saat ada konflik dalam tim, sebaiknya...",
        options: [
          "Fokus pada masalah dan mencari solusi bersama",
          "Menyalahkan satu orang",
          "Meninggalkan kelompok",
          "Mendiamkan semua orang",
        ],
        answer: 0,
        explain: "Fokus pada masalah dan solusi bersama membantu menyelesaikan konflik secara sehat.",
      },
    ],
  },
  {
    id: "manajemen-diri",
    title: "Manajemen Diri",
    icon: "⏳",
    tint: "rgba(217,154,22,.14)",
    tagline: "Kelola waktu, bangun kebiasaan, dan bertanggung jawab.",
    description:
      "Manajemen diri membantumu mengatur waktu, membangun kebiasaan positif, menjaga disiplin, dan bertanggung jawab atas pilihanmu.",
    duration: "13 menit",
    subtopics: [
      "Manajemen waktu",
      "Membangun kebiasaan positif",
      "Disiplin",
      "Tanggung jawab",
    ],
    objectives: [
      "Menentukan prioritas dan mengatur waktu dengan lebih baik.",
      "Membangun satu kebiasaan positif yang realistis.",
      "Memahami makna disiplin dan tanggung jawab.",
    ],
    content: `
      <h2>Mengapa Manajemen Diri Penting?</h2>
      <p>Manajemen diri adalah kemampuan mengarahkan perhatian, waktu, dan tenaga untuk hal yang benar-benar penting. Ini bukan tentang sibuk sepanjang hari, tetapi tentang bergerak ke arah yang kamu pilih.</p>

      <h3>Manajemen Waktu</h3>
      <ul>
        <li>Tulis tugas dan tentukan prioritas.</li>
        <li>Kerjakan tugas tersulit saat energimu masih tinggi.</li>
        <li>Beri jeda istirahat agar tetap fokus.</li>
        <li>Pecah tugas besar menjadi langkah kecil.</li>
      </ul>

      <h3>Membangun Kebiasaan Positif</h3>
      <p>Kebiasaan terbentuk dari pengulangan. Mulailah dari kebiasaan yang sangat kecil agar mudah dipertahankan, misalnya membaca 5 menit setiap hari atau merapikan meja sebelum belajar.</p>

      <div class="callout">
        <strong>Mulai kecil:</strong> pilih satu kebiasaan baik dan lakukan setiap hari selama seminggu. Konsistensi mengalahkan intensitas sesaat.
      </div>

      <h3>Disiplin dan Tanggung Jawab</h3>
      <p>Disiplin bukan tentang memaksa diri terus-menerus, tetapi tentang menepati komitmen kecil pada diri sendiri. Tanggung jawab berarti berani mengakui hasil pilihanmu dan memperbaikinya bila perlu.</p>

      <h3>Contoh Kasus</h3>
      <p>Andi ingin mahir berbicara di depan umum. Ia menyisihkan 15 menit setiap hari untuk berlatih, merekam dirinya, dan meminta masukan. Dalam sebulan, kepercayaan dirinya meningkat pesat.</p>

      <div class="callout warn">
        <strong>Ingat:</strong> tujuan yang jelas dan terukur lebih mudah dicapai daripada keinginan yang terlalu umum.
      </div>
    `,
    reflection:
      "Apa satu tujuan kecil yang ingin kamu capai minggu ini, dan langkah pertama apa yang akan kamu lakukan hari ini?",
    quiz: [
      {
        q: "Tujuan yang baik sebaiknya...",
        options: [
          "Sangat umum dan tidak terukur",
          "Jelas dan dapat diukur",
          "Hanya diimpikan tanpa tindakan",
          "Bergantung sepenuhnya pada orang lain",
        ],
        answer: 1,
        explain: "Tujuan yang jelas dan terukur lebih mudah direncanakan dan dievaluasi.",
      },
      {
        q: "Cara membangun kebiasaan yang realistis adalah...",
        options: [
          "Langsung mengubah semuanya sekaligus",
          "Memulai dari langkah kecil dan konsisten",
          "Menunggu motivasi besar datang",
          "Meniru kebiasaan orang lain tanpa menyesuaikan",
        ],
        answer: 1,
        explain: "Kebiasaan lebih mudah terbentuk dari langkah kecil yang dilakukan konsisten.",
      },
      {
        q: "Cara mengelola waktu yang baik adalah...",
        options: [
          "Mengerjakan semuanya sekaligus",
          "Menentukan prioritas dan memberi jeda",
          "Menunda sampai mendesak",
          "Tidak pernah beristirahat",
        ],
        answer: 1,
        explain: "Menentukan prioritas dan memberi jeda membantu bekerja lebih fokus dan seimbang.",
      },
    ],
  },
];

/* ---------- Kenali Diri (Self Discovery) ---------- */
const SELF_DISCOVERY = {
  intro:
    "Jawab dengan jujur sesuai dirimu saat ini. Tidak ada jawaban benar atau salah. Hasilnya adalah cermin untuk refleksi, bukan label permanen.",
  traits: {
    kreatif: {
      name: "Si Kreatif",
      emoji: "🎨",
      desc: "Kamu cenderung suka ide baru, imajinasi, dan cara berpikir yang berbeda.",
      themes: ["percaya-diri", "komunikasi-sosial"],
      tips: [
        "Salurkan ide lewat proyek kreatif: menulis, menggambar, atau membuat karya.",
        "Latih ide dengan mencatat hal-hal menarik yang kamu temui.",
        "Belajar menerima masukan agar ide makin matang.",
      ],
    },
    analitis: {
      name: "Si Analitis",
      emoji: "🔍",
      desc: "Kamu cenderung teliti, suka memecahkan masalah, dan berpikir runtut.",
      themes: ["manajemen-diri", "kecerdasan-emosional"],
      tips: [
        "Asah logika dengan teka-teki dan soal analisis.",
        "Biasakan membuat daftar langkah saat menyelesaikan masalah.",
        "Seimbangkan analisis dengan keberanian mencoba.",
      ],
    },
    sosial: {
      name: "Si Sosial",
      emoji: "🤝",
      desc: "Kamu cenderung peduli pada orang lain dan nyaman bekerja sama.",
      themes: ["komunikasi-sosial", "percaya-diri"],
      tips: [
        "Ambil peran dalam kegiatan kelompok atau organisasi.",
        "Latih mendengarkan dan memberi dukungan kepada teman.",
        "Jaga energi diri agar tetap seimbang saat membantu orang lain.",
      ],
    },
    praktis: {
      name: "Si Praktis",
      emoji: "🛠️",
      desc: "Kamu cenderung suka tindakan nyata, pengalaman langsung, dan hasil yang terlihat.",
      themes: ["manajemen-diri", "mengenal-diri"],
      tips: [
        "Belajar lewat praktik dan proyek nyata.",
        "Buat target kecil yang bisa langsung dicoba.",
        "Refleksikan hasil praktik untuk terus memperbaiki cara kerja.",
      ],
    },
  },
  questions: [
    {
      q: "Saat punya waktu luang, kamu paling suka...",
      options: [
        { t: "Menggambar, menulis, atau membuat sesuatu", tag: "kreatif" },
        { t: "Memecahkan teka-teki atau membaca hal baru", tag: "analitis" },
        { t: "Ngobrol dan berkumpul dengan teman", tag: "sosial" },
        { t: "Mencoba hal praktis seperti memperbaiki barang", tag: "praktis" },
      ],
    },
    {
      q: "Saat menghadapi masalah, kamu biasanya...",
      options: [
        { t: "Mencari cara baru yang belum terpikirkan", tag: "kreatif" },
        { t: "Menganalisis penyebabnya langkah demi langkah", tag: "analitis" },
        { t: "Bercerita dan meminta pendapat orang lain", tag: "sosial" },
        { t: "Langsung mencoba solusi yang paling nyata", tag: "praktis" },
      ],
    },
    {
      q: "Kegiatan kelompok yang paling kamu nikmati adalah...",
      options: [
        { t: "Membuat ide dan konsep acara", tag: "kreatif" },
        { t: "Menyusun rencana dan strategi", tag: "analitis" },
        { t: "Mengatur komunikasi antaranggota", tag: "sosial" },
        { t: "Menyiapkan perlengkapan dan eksekusi", tag: "praktis" },
      ],
    },
    {
      q: "Kamu merasa paling bangga ketika...",
      options: [
        { t: "Berhasil membuat karya yang orisinal", tag: "kreatif" },
        { t: "Berhasil memecahkan masalah yang rumit", tag: "analitis" },
        { t: "Berhasil membantu atau membuat orang lain nyaman", tag: "sosial" },
        { t: "Berhasil menyelesaikan sesuatu dengan tangan sendiri", tag: "praktis" },
      ],
    },
    {
      q: "Cara belajar yang paling cocok untukmu adalah...",
      options: [
        { t: "Membuat mind map dan visual menarik", tag: "kreatif" },
        { t: "Membaca detail dan mencatat poin penting", tag: "analitis" },
        { t: "Berdiskusi dan belajar bersama teman", tag: "sosial" },
        { t: "Langsung mencoba praktik dan latihan", tag: "praktis" },
      ],
    },
    {
      q: "Teman-teman biasanya memintamu untuk...",
      options: [
        { t: "Memberi ide segar", tag: "kreatif" },
        { t: "Membantu memikirkan solusi", tag: "analitis" },
        { t: "Menjadi pendengar dan penengah", tag: "sosial" },
        { t: "Membantu mengerjakan sesuatu", tag: "praktis" },
      ],
    },
    {
      q: "Hal yang membuatmu semangat adalah...",
      options: [
        { t: "Kebebasan berkreasi", tag: "kreatif" },
        { t: "Tantangan yang mengasah otak", tag: "analitis" },
        { t: "Bekerja bersama orang lain", tag: "sosial" },
        { t: "Hasil nyata yang bisa dilihat", tag: "praktis" },
      ],
    },
    {
      q: "Saat mengerjakan tugas besar, kamu lebih suka...",
      options: [
        { t: "Merancang ide dan tampilan", tag: "kreatif" },
        { t: "Menyusun data dan analisis", tag: "analitis" },
        { t: "Membagi tugas dan menjaga kerja sama", tag: "sosial" },
        { t: "Mengerjakan bagian teknis dan eksekusi", tag: "praktis" },
      ],
    },
  ],
};

/* ---------- What Would You Do? ---------- */
const WWYD = [
  {
    id: "w1",
    tag: "Kejujuran",
    title: "Temanmu menyontek saat ulangan",
    situation:
      "Saat ulangan, teman sebangkumu terus berusaha melihat jawabanmu dan meminta kamu membiarkannya menyontek. Kamu ingin menjaga pertemanan, tetapi juga tahu menyontek itu salah.",
    choices: [
      {
        text: "Membiarkannya menyontek agar tidak merusak pertemanan.",
        level: "bad",
        result:
          "Kamu menghindari konflik sesaat, tetapi ikut melanggar aturan kejujuran. Dalam jangka panjang, kebiasaan ini bisa merugikan kalian berdua.",
      },
      {
        text: "Menutupi jawabanmu dengan tenang dan tetap mengerjakan sendiri.",
        level: "good",
        result:
          "Kamu menjaga integritas tanpa membuat keributan. Ini pilihan yang menghargai kejujuran dan tetap menjaga suasana.",
      },
      {
        text: "Marah dan mempermalukannya di depan kelas.",
        level: "mid",
        result:
          "Kamu benar soal kejujuran, tetapi cara menyampaikannya bisa melukai orang lain. Lebih baik menegur dengan sopan setelah ulangan.",
      },
    ],
    lesson:
      "Kejujuran penting, tetapi cara menyampaikannya juga perlu dijaga agar tidak melukai orang lain.",
  },
  {
    id: "w2",
    tag: "Ketangguhan",
    title: "Kamu gagal dalam sebuah lomba",
    situation:
      "Kamu sudah berlatih keras untuk lomba, tetapi tidak menang. Kamu merasa kecewa dan malu kepada teman-teman.",
    choices: [
      {
        text: "Berhenti mengikuti lomba karena merasa tidak mampu.",
        level: "bad",
        result:
          "Menghindari tantangan memang terasa aman, tetapi membuatmu kehilangan kesempatan untuk berkembang.",
      },
      {
        text: "Menyalahkan juri dan teman-teman yang tidak mendukung.",
        level: "mid",
        result:
          "Rasa kecewa itu wajar, tetapi menyalahkan orang lain tidak membantumu menjadi lebih baik.",
      },
      {
        text: "Mengevaluasi kekurangan dan berlatih lagi untuk kesempatan berikutnya.",
        level: "good",
        result:
          "Kamu mengubah kegagalan menjadi pelajaran. Sikap ini menumbuhkan ketangguhan dan pola pikir berkembang.",
      },
    ],
    lesson:
      "Kegagalan bukan akhir, melainkan informasi berharga untuk memperbaiki diri.",
  },
  {
    id: "w3",
    tag: "Empati",
    title: "Temanmu diejek di grup chat",
    situation:
      "Di grup kelas, beberapa teman mengirim ejekan tentang seorang teman yang tidak ikut grup. Kamu merasa tidak nyaman melihatnya.",
    choices: [
      {
        text: "Ikut tertawa agar tidak dianggap aneh.",
        level: "bad",
        result:
          "Ikut serta membuat ejekan terasa dibenarkan dan melukai perasaan orang lain.",
      },
      {
        text: "Diam saja karena bukan urusanmu.",
        level: "mid",
        result:
          "Tidak ikut mengejek itu baik, tetapi diam saja berarti membiarkan perundungan berlanjut.",
      },
      {
        text: "Menegur dengan sopan dan menanyakan perasaan teman tersebut.",
        level: "good",
        result:
          "Kamu menunjukkan empati dan keberanian. Tindakan kecilmu bisa menghentikan perundungan.",
      },
    ],
    lesson:
      "Empati berarti berani membela yang benar dan peduli pada perasaan orang lain.",
  },
  {
    id: "w4",
    tag: "Tanggung Jawab",
    title: "Anggota kelompokmu tidak mengerjakan tugas",
    situation:
      "Tugas kelompok harus dikumpulkan besok. Salah satu anggota tidak mengerjakan bagiannya dan tidak merespons pesan.",
    choices: [
      {
        text: "Mengerjakan semuanya sendiri sambil menyalahkannya.",
        level: "mid",
        result:
          "Tugas selesai, tetapi kamu mengorbankan waktu dan menyimpan rasa kesal. Komunikasi bisa mencegah hal ini.",
      },
      {
        text: "Membiarkan bagiannya kosong agar ia belajar tanggung jawab.",
        level: "bad",
        result:
          "Seluruh kelompok bisa terkena akibatnya. Tanggung jawab pribadi sebaiknya diselesaikan dengan komunikasi.",
      },
      {
        text: "Menghubunginya dengan tenang, membagi ulang tugas, dan mencari solusi bersama.",
        level: "good",
        result:
          "Kamu mengedepankan komunikasi dan solusi. Ini menyelamatkan tugas sekaligus menjaga hubungan.",
      },
    ],
    lesson:
      "Komunikasi yang tenang dan solusi bersama lebih efektif daripada menyalahkan.",
  },
];

/* ---------- Brain Challenge ---------- */
const BRAIN = [
  {
    type: "Pola",
    q: "Lanjutkan pola berikut: 2, 4, 8, 16, ...",
    options: ["18", "24", "32", "20"],
    answer: 2,
    explain: "Setiap angka dikali 2. Jadi 16 × 2 = 32.",
  },
  {
    type: "Logika",
    q: "Semua siswa memakai seragam. Andi adalah siswa. Maka...",
    options: [
      "Andi mungkin memakai seragam",
      "Andi pasti memakai seragam",
      "Andi tidak memakai seragam",
      "Tidak dapat disimpulkan",
    ],
    answer: 1,
    explain: "Jika semua siswa memakai seragam dan Andi siswa, maka Andi pasti memakai seragam.",
  },
  {
    type: "Matematika",
    q: "Sebuah buku harga Rp40.000 didiskon 25%. Berapa harga setelah diskon?",
    options: ["Rp25.000", "Rp30.000", "Rp35.000", "Rp20.000"],
    answer: 1,
    explain: "Diskon 25% dari 40.000 = 10.000. Harga akhir 40.000 − 10.000 = 30.000.",
  },
  {
    type: "Analisis",
    q: "Jika hari ini Rabu, hari apa 10 hari lagi?",
    options: ["Jumat", "Sabtu", "Minggu", "Senin"],
    answer: 1,
    explain: "10 hari = 1 minggu 3 hari. Rabu + 3 hari = Sabtu.",
  },
  {
    type: "Pola",
    q: "Lanjutkan pola huruf: A, C, E, G, ...",
    options: ["H", "I", "J", "K"],
    answer: 1,
    explain: "Pola melompati satu huruf: A, C, E, G, I.",
  },
  {
    type: "Logika",
    q: "Kamu melihat awan gelap dan mendengar guntur. Kesimpulan paling masuk akal adalah...",
    options: [
      "Pasti akan hujan deras sepanjang hari",
      "Kemungkinan akan turun hujan",
      "Cuaca akan cerah",
      "Tidak ada hubungannya",
    ],
    answer: 1,
    explain: "Awan gelap dan guntur menandakan kemungkinan hujan, tetapi belum tentu sepanjang hari.",
  },
  {
    type: "Matematika",
    q: "Jika 3 pensil berharga Rp6.000, berapa harga 5 pensil?",
    options: ["Rp8.000", "Rp9.000", "Rp10.000", "Rp12.000"],
    answer: 2,
    explain: "Satu pensil Rp2.000. Lima pensil = 5 × 2.000 = Rp10.000.",
  },
  {
    type: "Analisis",
    q: "Sebuah tugas butuh 4 jam. Jika kamu mulai pukul 19.30, kapan selesai?",
    options: ["22.30", "23.00", "23.30", "00.30"],
    answer: 2,
    explain: "19.30 + 4 jam = 23.30.",
  },
];

/* ---------- Daily Challenge Pool ---------- */
const DAILY_POOL = [
  {
    icon: "🗣️",
    title: "Berani menyampaikan pendapat",
    desc: "Sampaikan satu pendapatmu dengan sopan dalam diskusi atau percakapan hari ini.",
  },
  {
    icon: "🤝",
    title: "Bantu satu orang",
    desc: "Bantu teman, keluarga, atau siapa pun yang membutuhkan, sekecil apa pun bantuannya.",
  },
  {
    icon: "🧩",
    title: "Selesaikan satu teka-teki logika",
    desc: "Coba selesaikan satu teka-teki atau soal logika di Brain Challenge.",
  },
  {
    icon: "🔍",
    title: "Bedakan fakta dan opini",
    desc: "Temukan satu berita atau informasi hari ini, lalu tentukan mana fakta dan mana opini.",
  },
  {
    icon: "📝",
    title: "Lakukan refleksi diri",
    desc: "Tulis satu hal baru yang kamu pelajari tentang dirimu di Reflection Journal.",
  },
  {
    icon: "😌",
    title: "Latih jeda emosi",
    desc: "Saat merasa kesal, tarik napas dalam dan tunggu 10 detik sebelum merespons.",
  },
  {
    icon: "🌱",
    title: "Lakukan satu kebiasaan baik",
    desc: "Pilih satu kebiasaan kecil positif dan lakukan hari ini, misalnya merapikan meja.",
  },
  {
    icon: "💬",
    title: "Dengarkan tanpa menyela",
    desc: "Dengarkan seseorang berbicara sampai selesai tanpa menyela hari ini.",
  },
  {
    icon: "🎯",
    title: "Tetapkan satu tujuan kecil",
    desc: "Tentukan satu tujuan kecil untuk hari ini dan usahakan tercapai.",
  },
  {
    icon: "🙏",
    title: "Ucapkan terima kasih",
    desc: "Ucapkan terima kasih dengan tulus kepada seseorang yang membantumu.",
  },
];

/* ---------- Achievements ---------- */
const ACHIEVEMENTS = [
  {
    id: "first-step",
    icon: "🌱",
    title: "Langkah Pertama",
    desc: "Selesaikan 1 modul pembelajaran.",
    test: function (s) { return s.materialsDone.length >= 1; },
  },
  {
    id: "explorer",
    icon: "🧭",
    title: "Penjelajah",
    desc: "Selesaikan 3 modul pembelajaran.",
    test: function (s) { return s.materialsDone.length >= 3; },
  },
  {
    id: "scholar",
    icon: "🎓",
    title: "Cendekiawan",
    desc: "Selesaikan semua 5 tema pembelajaran.",
    test: function (s) { return s.materialsDone.length >= 5; },
  },
  {
    id: "self-aware",
    icon: "🪞",
    title: "Kenali Diri",
    desc: "Selesaikan Kenali Diri.",
    test: function (s) { return !!s.selfDiscoveryDone; },
  },
  {
    id: "decision-maker",
    icon: "⚖️",
    title: "Pengambil Keputusan",
    desc: "Selesaikan 3 skenario What Would You Do?.",
    test: function (s) { return s.wwydDone.length >= 3; },
  },
  {
    id: "sharp-mind",
    icon: "🧠",
    title: "Otak Tajam",
    desc: "Jawab 5 soal Brain Challenge dengan benar.",
    test: function (s) { return s.brainCorrect.length >= 5; },
  },
  {
    id: "reflective",
    icon: "📖",
    title: "Penulis Reflektif",
    desc: "Tulis 3 catatan di Reflection Journal.",
    test: function (s) { return s.journal.length >= 3; },
  },
  {
    id: "streak-3",
    icon: "🔥",
    title: "Konsisten",
    desc: "Belajar 3 hari berturut-turut.",
    test: function (s) { return s.streak.count >= 3; },
  },
  {
    id: "daily-first",
    icon: "☀️",
    title: "Tantangan Pertama",
    desc: "Selesaikan 1 Daily Challenge.",
    test: function (s) { return Object.keys(s.dailyDone).length >= 1; },
  },
  {
    id: "level-up",
    icon: "⬆️",
    title: "Naik Level",
    desc: "Capai Level 2.",
    test: function (s) { return s.xp >= 120; },
  },
  {
    id: "rising-star",
    icon: "⭐",
    title: "Bintang Berkembang",
    desc: "Capai Level 4.",
    test: function (s) { return s.xp >= 600; },
  },
  {
    id: "xp-500",
    icon: "💎",
    title: "Kolektor XP",
    desc: "Kumpulkan 500 XP.",
    test: function (s) { return s.xp >= 500; },
  },
];

/* ---------- Level ---------- */
const LEVELS = [
  { level: 1, name: "Langkah Awal", min: 0 },
  { level: 2, name: "Penjelajah Diri", min: 120 },
  { level: 3, name: "Pemikir Sehat", min: 300 },
  { level: 4, name: "Pengembang Diri", min: 600 },
  { level: 5, name: "Pribadi Tangguh", min: 1000 },
];
