import type { Quality } from "./realms";

export type AvatarGender = "L" | "P";

export type PetualanganTheme = "village" | "bridge" | "garden" | "forest" | "palace";

export type PetualanganChallengeType = "mc" | "tf" | "order" | "match" | "bacaan" | "situation";

export type PosePreviewKey =
  | "takbir"
  | "sedekap"
  | "rukuk"
  | "iktidal"
  | "sujud"
  | "duduk"
  | "salam"
  | "wudu";

export type PetualanganChallenge = {
  id: string;
  level: number;
  type: PetualanganChallengeType;
  prompt: string;
  explanation: string;
  options?: string[];
  answer?: number;
  items?: string[];
  posePreview?: PosePreviewKey;
  arabicText?: string;
  latinText?: string;
  situationNote?: string;
};

export type PetualanganLevel = {
  id: number;
  name: string;
  subtitle: string;
  topicSummary: string;
  theme: PetualanganTheme;
  badge: string;
  accessory: string;
  companionIntro: string;
  gateTitle: string;
};

export const PETUALANGAN_LEVELS: readonly PetualanganLevel[] = [
  {
    id: 0,
    name: "Desa Sahabat Sholat",
    subtitle: "Pengenalan Sholat & Suasana Pagi Desa",
    topicSummary: "Pengertian sholat, hukum sholat fardhu, 5 sholat fardhu, nama & waktu pelaksanaannya.",
    theme: "village",
    badge: "Penjelajah Desa Sholat",
    accessory: "Syal Hijau",
    companionIntro:
      "Assalamu'alaikum! Aku Sami. Selamat datang di Desa Sahabat Sholat. Ayo berjalan ke halaman masjid desa dan selesaikan 10 tantangan pengenalan sholat!",
    gateTitle: "Gerbang Level 1: Desa Sahabat Sholat",
  },
  {
    id: 1,
    name: "Jembatan Lima Waktu",
    subtitle: "Lima Gerbang Sholat & Jumlah Rakaat",
    topicSummary: "Jumlah rakaat Subuh, Zuhur, Asar, Magrib, Isya serta membedakan sholat 2, 3, dan 4 rakaat.",
    theme: "bridge",
    badge: "Penjaga Lima Waktu",
    accessory: "Tas Sajadah",
    companionIntro:
      "Hebat! Seberangi Jembatan Lima Waktu yang punya lima gerbang waktu sholat fardhu, lalu selesaikan tantangan rakaatnya di tengah jembatan!",
    gateTitle: "Gerbang Level 2: Jembatan Lima Waktu",
  },
  {
    id: 2,
    name: "Taman Rukun Sholat",
    subtitle: "Plaza Pilar Rukun, Gerakan & Bacaan",
    topicSummary: "Rukun sholat, urutan gerakan, bacaan sholat, serta mengenali berdiri, rukuk, iktidal, sujud, duduk, dan salam.",
    theme: "garden",
    badge: "Ahli Rukun Sholat",
    accessory: "Pin Bintang Emas",
    companionIntro:
      "Selamat datang di Taman Rukun Sholat! Kunjungi Plaza Pilar Rukun di dekat air mancur untuk mencocokkan gerakan dan bacaan sholat dengan tertib.",
    gateTitle: "Gerbang Level 3: Taman Rukun Sholat",
  },
  {
    id: 3,
    name: "Hutan Sunnah",
    subtitle: "Air Terjun, Jembatan Kayu & Sunnah Sholat",
    topicSummary: "Amalan sunnah dalam sholat, bersuci (wudu), azan & ikamah, serta adab tenang di tempat ibadah.",
    theme: "forest",
    badge: "Penjelajah Hutan Sunnah",
    accessory: "Selempang Kehormatan",
    companionIntro:
      "MasyaAllah, sejuknya Hutan Sunnah! Seberangi jembatan kayu di dekat air terjun menuju gazebo untuk menyelesaikan tantangan sunnah dan adab sholat.",
    gateTitle: "Gerbang Level 4: Hutan Sunnah",
  },
  {
    id: 4,
    name: "Istana Sahabat Sholat",
    subtitle: "Syarat Sholat, Dzikir & Tantangan Puncak",
    topicSummary: "Syarat wajib & syarat sah sholat, hal yang membatalkan sholat, dzikir setelah sholat, dan sholat berjamaah.",
    theme: "palace",
    badge: "Sahabat Sholat Sejati",
    accessory: "Mahkota Bintang",
    companionIntro:
      "Alhamdulillah, kamu tiba di Istana Sahabat Sholat! Selesaikan misi terakhir di Bintang Kehormatan untuk membuka gerbang istana dan meraih Sertifikat Sahabat Sholat.",
    gateTitle: "Gerbang Level 5: Istana Sahabat Sholat",
  },
] as const;

export const CHALLENGE_TYPE_LABEL: Record<PetualanganChallengeType, string> = {
  mc: "Pilihan Ganda",
  tf: "Benar atau Salah",
  order: "Susun Urutan",
  match: "Cocokkan Gerakan",
  bacaan: "Pilih Bacaan",
  situation: "Situasi Sehari-hari",
};

const TF_OPTIONS = ["Benar", "Salah"];

const q = (
  level: number,
  num: number,
  type: PetualanganChallengeType,
  prompt: string,
  explanation: string,
  rest: Omit<PetualanganChallenge, "id" | "level" | "type" | "prompt" | "explanation">,
): PetualanganChallenge => ({
  id: `lvl${level + 1}-q${num}`,
  level,
  type,
  prompt,
  explanation,
  ...rest,
});

export const PETUALANGAN_BANK: readonly PetualanganChallenge[] = [
  // ================= LEVEL 1: TAMAN SAHABAT SHOLAT (11 soal) =================
  q(0, 1, "mc", "Apa yang dimaksud dengan sholat?", "Sholat adalah ibadah kepada Allah berupa ucapan dan gerakan tertentu yang diawali takbiratul ihram dan diakhiri salam.", {
    options: [
      "Ibadah kepada Allah yang diawali takbir dan diakhiri salam",
      "Permainan bersama teman di lapangan",
      "Olahraga pagi sebelum berangkat sekolah",
      "Tidur siang di kamar yang bersih",
    ],
    answer: 0,
  }),
  q(0, 2, "mc", "Bagaimana hukum melaksanakan sholat fardhu lima waktu bagi muslim yang sudah wajib?", "Sholat fardhu hukumnya wajib (fardhu 'ain), artinya harus dikerjakan setiap hari.", {
    options: ["Wajib dikerjakan", "Boleh ditinggalkan sesuka hati", "Hanya setahun sekali", "Dilarang dilakukan"],
    answer: 0,
  }),
  q(0, 3, "mc", "Berapa jumlah sholat fardhu yang wajib dikerjakan dalam sehari semalam?", "Ada 5 waktu sholat fardhu sehari semalam: Subuh, Zuhur, Asar, Magrib, dan Isya.", {
    options: ["3 waktu", "4 waktu", "5 waktu", "7 waktu"],
    answer: 2,
  }),
  q(0, 4, "tf", "Sholat fardhu dalam sehari ada lima waktu, yaitu Subuh, Zuhur, Asar, Magrib, dan Isya.", "Benar! Kelima sholat itu dikerjakan setiap hari sejak terbit fajar hingga malam hari.", {
    options: TF_OPTIONS,
    answer: 0,
  }),
  q(0, 5, "mc", "Sholat yang dikerjakan pada pagi hari saat fajar terbit sebelum matahari terbit adalah sholat …", "Sholat Subuh dilaksanakan di pagi hari setelah terbit fajar hingga sebelum matahari terbit.", {
    options: ["Zuhur", "Subuh", "Asar", "Magrib"],
    answer: 1,
  }),
  q(0, 6, "mc", "Sholat yang dikerjakan tepat ketika matahari terbenam di sore hari adalah sholat …", "Waktu sholat Magrib dimulai saat matahari terbenam.", {
    options: ["Subuh", "Zuhur", "Magrib", "Isya"],
    answer: 2,
  }),
  q(0, 7, "tf", "Sholat merupakan tiang agama bagi umat Islam.", "Benar! Nabi Muhammad SAW bersabda bahwa sholat adalah tiang agama.", {
    options: TF_OPTIONS,
    answer: 0,
  }),
  q(0, 8, "situation", "Matahari sudah tinggi di tengah siang hari dan jam istirahat sekolah tiba. Adzan terdengar. Sholat apa yang masuk waktunya?", "Di tengah siang hari setelah matahari condong, umat Islam melaksanakan sholat Zuhur.", {
    situationNote: "Pukul 12.15 siang hari, adzan berkumandang di masjid sekolah.",
    options: ["Sholat Zuhur", "Sholat Subuh", "Sholat Magrib", "Sholat Isya"],
    answer: 0,
  }),
  q(0, 9, "situation", "Sore hari pukul 15.30, Ahmad selesai membantu ibu menyiram tanaman. Terdengar adzan dari musala. Sholat apa yang segera dikerjakan Ahmad?", "Pada sore hari sebelum matahari terbenam, kita mengerjakan sholat Asar.", {
    situationNote: "Sore hari pukul 15.30, matahari masih bersinar hangat.",
    options: ["Sholat Subuh", "Sholat Asar", "Sholat Isya", "Sholat Zuhur"],
    answer: 1,
  }),
  q(0, 10, "bacaan", "Kalimat yang diucapkan saat memulai sholat (takbiratul ihram) adalah …", "Sholat selalu dimulai dengan takbiratul ihram: Allāhu akbar (Allah Maha Besar).", {
    arabicText: "اللّٰهُ أَكْبَرُ",
    latinText: "Allāhu akbar",
    options: ["Allāhu akbar", "Alḥamdulillāh", "Astaghfirullāh", "Subḥānallāh"],
    answer: 0,
  }),
  q(0, 11, "order", "Susun urutan waktu sholat dari pagi hingga siang hari!", "Urutan sholat mulai pagi hingga sore adalah Subuh, lalu Zuhur, lalu Asar.", {
    items: ["Subuh (Pagi)", "Zuhur (Siang)", "Asar (Sore)"],
  }),

  // ================= LEVEL 2: JEMBATAN LIMA WAKTU (11 soal) =================
  q(1, 1, "mc", "Berapa jumlah rakaat sholat Subuh?", "Sholat Subuh berjumlah 2 rakaat.", {
    options: ["2 rakaat", "3 rakaat", "4 rakaat", "5 rakaat"],
    answer: 0,
  }),
  q(1, 2, "mc", "Sholat fardhu yang jumlahnya 3 rakaat adalah sholat …", "Hanya sholat Magrib yang memiliki 3 rakaat di antara lima sholat fardhu.", {
    options: ["Subuh", "Zuhur", "Magrib", "Isya"],
    answer: 2,
  }),
  q(1, 3, "mc", "Kelompok sholat fardhu yang masing-masing berjumlah 4 rakaat adalah …", "Zuhur, Asar, dan Isya semuanya berjumlah 4 rakaat.", {
    options: [
      "Zuhur, Asar, dan Isya",
      "Subuh, Zuhur, dan Magrib",
      "Subuh, Magrib, dan Isya",
      "Subuh, Asar, dan Magrib",
    ],
    answer: 0,
  }),
  q(1, 4, "tf", "Jumlah seluruh rakaat sholat fardhu dalam sehari semalam adalah 17 rakaat.", "Benar! 2 (Subuh) + 4 (Zuhur) + 4 (Asar) + 3 (Magrib) + 4 (Isya) = 17 rakaat.", {
    options: TF_OPTIONS,
    answer: 0,
  }),
  q(1, 5, "tf", "Sholat Isya berjumlah 3 rakaat, sama seperti sholat Magrib.", "Salah! Sholat Isya berjumlah 4 rakaat, sedangkan sholat Magrib berjumlah 3 rakaat.", {
    options: TF_OPTIONS,
    answer: 1,
  }),
  q(1, 6, "order", "Susun urutan 5 sholat fardhu dari pagi hingga malam dengan benar!", "Urutan lima waktu sholat adalah Subuh → Zuhur → Asar → Magrib → Isya.", {
    items: ["Subuh", "Zuhur", "Asar", "Magrib", "Isya"],
  }),
  q(1, 7, "mc", "Setelah melaksanakan sholat Asar pada sore hari, sholat fardhu berikutnya adalah …", "Setelah Asar adalah waktu Magrib ketika matahari terbenam.", {
    options: ["Subuh", "Zuhur", "Magrib", "Isya"],
    answer: 2,
  }),
  q(1, 8, "situation", "Aisyah sudah sholat Magrib 3 rakaat. Malam hari pukul 19.30 ia bersiap sholat lagi sebelum tidur. Berapa rakaat sholat yang akan dikerjakan Aisyah?", "Setelah Magrib pada malam hari adalah sholat Isya yang berjumlah 4 rakaat.", {
    situationNote: "Pukul 19.30 malam, langit sudah gelap dan masuk waktu Isya.",
    options: ["2 rakaat", "3 rakaat", "4 rakaat", "5 rakaat"],
    answer: 2,
  }),
  q(1, 9, "match", "Manakah pasangan nama sholat dan jumlah rakaat yang TEPAT?", "Subuh = 2 rakaat, Magrib = 3 rakaat, Zuhur/Asar/Isya = 4 rakaat.", {
    posePreview: "sedekap",
    options: [
      "Subuh = 2 rakaat",
      "Magrib = 4 rakaat",
      "Zuhur = 3 rakaat",
      "Isya = 2 rakaat",
    ],
    answer: 0,
  }),
  q(1, 10, "bacaan", "Pada niat sholat fardhu, jumlah rakaat yang diucapkan untuk sholat Magrib adalah …", "Niat sholat Magrib menyebutkan 'tsalātsa raka‘ātin' (tiga rakaat).", {
    latinText: "Uṣallī farḍal-maghribi … mustaqbilal-qiblati adā’an lillāhi ta‘ālā",
    options: [
      "Tsalātsa raka‘ātin (3 rakaat)",
      "Rak‘ataini (2 rakaat)",
      "Arba‘a raka‘ātin (4 rakaat)",
      "Khamsa raka‘ātin (5 rakaat)",
    ],
    answer: 0,
  }),
  q(1, 11, "mc", "Manakah sholat yang paling sedikit jumlah rakaatnya dalam sehari?", "Sholat Subuh memiliki jumlah rakaat paling sedikit, yaitu 2 rakaat.", {
    options: ["Sholat Zuhur", "Sholat Subuh", "Sholat Asar", "Sholat Isya"],
    answer: 1,
  }),

  // ================= LEVEL 3: KAMPUNG RUKUN SHOLAT (11 soal) =================
  q(2, 1, "mc", "Apa yang dimaksud dengan rukun sholat?", "Rukun sholat adalah bagian pokok dalam sholat yang wajib dilakukan; jika ditinggalkan, sholat tidak sah.", {
    options: [
      "Bagian pokok dalam sholat yang harus dikerjakan agar sholat sah",
      "Hiasan pakaian saat pergi ke masjid",
      "Doa tambahan sebelum tidur malam",
      "Warna sajadah yang digunakan untuk sholat",
    ],
    answer: 0,
  }),
  q(2, 2, "match", "Perhatikan gambar gerakan sholat di samping! Gerakan apakah ini?", "Dalam gerakan rukuk, badan membungkuk rata, kedua telapak tangan memegang lutut dengan tenang.", {
    posePreview: "rukuk",
    options: ["Rukuk", "Sujud", "Takbiratul ihram", "Duduk di antara dua sujud"],
    answer: 0,
  }),
  q(2, 3, "match", "Perhatikan ilustrasi gerakan ini! Bagian tubuh menempel di sajadah. Gerakan apakah ini?", "Saat sujud, dahi, hidung, kedua telapak tangan, kedua lutut, dan ujung jari kaki menempel lantai.", {
    posePreview: "sujud",
    options: ["Berdiri iktidal", "Rukuk", "Sujud", "Salam"],
    answer: 2,
  }),
  q(2, 4, "match", "Perhatikan pose anak muslim ini! Mengangkat kedua tangan sejajar bahu atau telinga saat memulai sholat disebut …", "Mengangkat kedua tangan sambil mengucap Allāhu akbar adalah gerakan takbiratul ihram.", {
    posePreview: "takbir",
    options: ["Salam", "Takbiratul ihram", "Sujud", "Duduk tasyahud"],
    answer: 1,
  }),
  q(2, 5, "order", "Susun urutan gerakan sholat berikut dari awal hingga sujud!", "Urutan yang benar: Berdiri takbir → Rukuk → Iktidal → Sujud.", {
    items: ["Takbiratul ihram", "Rukuk", "Iktidal", "Sujud"],
  }),
  q(2, 6, "order", "Susun urutan gerakan di akhir rakaat terakhir sholat!", "Setelah sujud kedua pada rakaat terakhir, kita duduk tasyahud akhir lalu salam.", {
    items: ["Sujud kedua", "Duduk tasyahud akhir", "Salam"],
  }),
  q(2, 7, "bacaan", "Bacaan tasbih yang dibaca ketika RUKUK adalah …", "Saat rukuk kita membaca Subḥāna rabbiyal-‘aẓīmi wa biḥamdih.", {
    arabicText: "سُبْحَانَ رَبِّيَ الْعَظِيْمِ وَبِحَمْدِهِ",
    options: [
      "Subḥāna rabbiyal-‘aẓīmi wa biḥamdih",
      "Subḥāna rabbiyal-a‘lā wa biḥamdih",
      "Sami‘allāhu liman ḥamidah",
      "Assalāmu ‘alaikum wa raḥmatullāh",
    ],
    answer: 0,
  }),
  q(2, 8, "bacaan", "Bacaan tasbih yang dibaca ketika SUJUD adalah …", "Saat sujud kita membaca Subḥāna rabbiyal-a‘lā wa biḥamdih.", {
    arabicText: "سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ",
    options: [
      "Subḥāna rabbiyal-‘aẓīmi wa biḥamdih",
      "Subḥāna rabbiyal-a‘lā wa biḥamdih",
      "Rabbanā lakal-ḥamd",
      "Bismillāhir-raḥmānir-raḥīm",
    ],
    answer: 1,
  }),
  q(2, 9, "bacaan", "Surah Al-Qur'an yang wajib dibaca pada setiap rakaat sholat (termasuk rukun sholat) adalah …", "Membaca Surah Al-Fatihah merupakan rukun sholat yang wajib dibaca di setiap rakaat.", {
    arabicText: "الْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ",
    options: ["Surah Al-Fatihah", "Surah Al-Kautsar", "Doa sebelum makan", "Doa naik kendaraan"],
    answer: 0,
  }),
  q(2, 10, "tf", "Setelah rukuk, kita berdiri tegak kembali yang disebut iktidal.", "Benar! Iktidal adalah bangkit berdiri tegak setelah rukuk dengan tenang (tumakninah).", {
    options: TF_OPTIONS,
    answer: 0,
  }),
  q(2, 11, "situation", "Budi melakukan gerakan sujud sangat cepat seperti burung mematuk makanan tanpa diam sejenak. Mengapa cara itu harus diperbaiki?", "Setiap gerakan rukun seperti rukuk, iktidal, sujud, dan duduk harus disertai tumakninah (tenang sejenak).", {
    situationNote: "Budi sholat terlalu terburu-buru sehingga tidak sempat diam saat sujud.",
    options: [
      "Karena sholat harus dilakukan dengan tumakninah (tenang sejenak)",
      "Karena sajadahnya berwarna biru",
      "Karena sholat harus sambil berlari",
      "Karena sujud tidak perlu menyentuh lantai",
    ],
    answer: 0,
  }),

  // ================= LEVEL 4: HUTAN SUNNAH (11 soal) =================
  q(3, 1, "mc", "Manakah yang termasuk amalan SUNNAH dalam sholat?", "Membaca doa iftitah, mengangkat kedua tangan saat takbir, dan membaca surah pendek setelah Al-Fatihah adalah sunnah sholat.", {
    options: [
      "Membaca doa iftitah setelah takbiratul ihram",
      "Meninggalkan sujud kedua",
      "Tidak membaca Surah Al-Fatihah",
      "Berbicara dengan teman di sebelah",
    ],
    answer: 0,
  }),
  q(3, 2, "mc", "Apa fungsi azan yang dikumandangkan dari masjid?", "Azan adalah panggilan mulia yang menandakan sudah masuk waktu sholat fardhu.", {
    options: [
      "Memberitahu bahwa waktu sholat fardhu sudah masuk",
      "Tanda waktu bermain game dimulai",
      "Pengumuman lomba lari",
      "Tanda jam pulang sekolah saja",
    ],
    answer: 0,
  }),
  q(3, 3, "mc", "Panggilan singkat yang dikumandangkan tepat sebelum sholat berjamaah dimulai disebut …", "Ikamah dikumandangkan ketika jamaah sudah siap berdiri untuk segera memulai sholat.", {
    options: ["Ikamah", "Doa makan", "Takbiran lebaran", "Salam"],
    answer: 0,
  }),
  q(3, 4, "tf", "Salah satu adab sebelum masuk ke dalam masjid adalah melangkahkan kaki kanan sambil membaca doa masuk masjid.", "Benar! Kita masuk masjid dengan kaki kanan, bersikap tenang, dan membaca doa.", {
    options: TF_OPTIONS,
    answer: 0,
  }),
  q(3, 5, "match", "Untuk menghilangkan hadas kecil sebelum sholat agar siap beribadah dengan suci, kita harus melakukan …", "Berwudu dengan air yang suci menyucikan kita dari hadas kecil sebelum sholat.", {
    posePreview: "wudu",
    options: ["Berwudu dengan air bersih", "Makan terlebih dahulu", "Berlari mengelilingi taman", "Langsung tidur"],
    answer: 0,
  }),
  q(3, 6, "situation", "Farhan melihat temannya bercanda dan berlarian di dalam masjid saat orang-orang bersiap sholat berjamaah. Sikap terbaik Farhan adalah …", "Di dalam masjid kita menjaga ketenangan, merapikan saf, dan mengingatkan teman dengan lembut.", {
    situationNote: "Suasana masjid sedang bersiap melaksanakan sholat berjamaah.",
    options: [
      "Mengingatkan teman dengan lembut agar tenang dan merapikan saf",
      "Ikut berlarian dan berteriak keras",
      "Mendorong teman hingga terjatuh",
      "Pulang dan tidak jadi sholat",
    ],
    answer: 0,
  }),
  q(3, 7, "match", "Gerakan menutup sholat dengan menoleh ke kanan lalu ke kiri sambil mengucap Assalāmu‘alaikum wa raḥmatullāh disebut …", "Salam ke kanan (rukun) lalu salam ke kiri (sunnah) menutup ibadah sholat.", {
    posePreview: "salam",
    options: ["Takbiratul ihram", "Rukuk", "Salam kanan dan kiri", "Iktidal"],
    answer: 2,
  }),
  q(3, 8, "mc", "Setelah membaca Surah Al-Fatihah pada rakaat pertama dan kedua, amalan sunnah yang dianjurkan adalah …", "Membaca surah pendek Al-Qur'an setelah Al-Fatihah pada rakaat pertama dan kedua merupakan sunnah sholat.", {
    options: [
      "Membaca surah pendek dari Al-Qur'an",
      "Langsung duduk tasyahud akhir",
      "Berjalan keluar saf",
      "Menoleh ke belakang",
    ],
    answer: 0,
  }),
  q(3, 9, "tf", "Meletakkan tangan kanan di atas tangan kiri di dada saat berdiri setelah takbiratul ihram termasuk sunnah sholat.", "Benar! Posisi bersedekap dengan tenang membantu kita lebih khusyuk saat sholat.", {
    options: TF_OPTIONS,
    answer: 0,
  }),
  q(3, 10, "bacaan", "Doa sunnah yang dibaca setelah takbiratul ihram sebelum membaca Surah Al-Fatihah disebut …", "Doa iftitah dibaca secara sunnah tepat setelah takbiratul ihram pada rakaat pertama.", {
    latinText: "Allāhu akbar kabīran wal-ḥamdu lillāhi katsīrā…",
    options: ["Doa iftitah", "Doa sebelum tidur", "Salam penutup", "Ikamah"],
    answer: 0,
  }),
  q(3, 11, "order", "Susun urutan persiapan sunnah dan adab beribadah di masjid dengan benar!", "Urutan yang baik: Berwudu → Melaksanakan sholat berjamaah → Berdzikir dan berdoa setelah sholat.", {
    items: ["Berwudu dengan bersih", "Melaksanakan sholat berjamaah", "Berdzikir dan berdoa setelah sholat"],
  }),

  // ================= LEVEL 5: ISTANA SAHABAT SHOLAT (11 soal) =================
  q(4, 1, "mc", "Manakah yang termasuk SYARAT WAJIB sholat?", "Syarat wajib sholat meliputi: beragama Islam, sudah balig, berakal sehat, dan suci dari haid/nifas (bagi perempuan).", {
    options: [
      "Beragama Islam, balig, dan berakal sehat",
      "Memakai baju mahal dan sepatu baru",
      "Membawa tas sekolah ke masjid",
      "Sholat hanya saat hari libur",
    ],
    answer: 0,
  }),
  q(4, 2, "mc", "Manakah yang termasuk SYARAT SAH sholat?", "Syarat sah sholat meliputi: suci dari hadas dan najis, menutup aurat, menghadap kiblat, dan sudah masuk waktu sholat.", {
    options: [
      "Suci dari hadas dan najis serta menghadap kiblat",
      "Sudah memiliki banyak mainan",
      "Sholat di tempat yang gelap",
      "Menunda sholat sampai waktunya habis",
    ],
    answer: 0,
  }),
  q(4, 3, "tf", "Syarat wajib adalah hal-hal yang membuat seseorang wajib melaksanakan sholat, sedangkan syarat sah adalah hal-hal yang harus dipenuhi agar sholatnya sah.", "Benar! Contoh syarat wajib ialah beragama Islam & balig; contoh syarat sah ialah berwudu & menghadap kiblat.", {
    options: TF_OPTIONS,
    answer: 0,
  }),
  q(4, 4, "mc", "Hal manakah di bawah ini yang MEMBATALKAN sholat?", "Berbicara dengan sengaja, makan/minum, tertawa terbahak-bahak, berhadas, dan meninggalkan rukun membatalkan sholat.", {
    options: [
      "Berbicara dengan sengaja atau makan saat sholat",
      "Membaca Surah Al-Fatihah dengan tartil",
      "Menutup aurat dengan rapi",
      "Menghadap ke arah kiblat",
    ],
    answer: 0,
  }),
  q(4, 5, "tf", "Jika seseorang buang angin (kentut) di tengah sholat, maka wudu dan sholatnya menjadi batal.", "Benar! Kentut membatalkan wudu sehingga sholatnya batal dan harus berwudu kembali.", {
    options: TF_OPTIONS,
    answer: 0,
  }),
  q(4, 6, "situation", "Ketika sedang sholat Zuhur, Hasan tidak sengaja tertawa terbahak-bahak karena mendengar suara lucu dari luar. Bagaimana status sholat Hasan?", "Tertawa terbahak-bahak membatalkan sholat, sehingga Hasan harus mengulang sholatnya dengan khusyuk.", {
    situationNote: "Hasan tertawa keras sampai bersuara saat sedang berdiri sholat.",
    options: [
      "Sholatnya batal dan harus diulang dengan khusyuk",
      "Tetap sah asalkan cepat selesai",
      "Boleh dilanjutkan sambil tertawa",
      "Mendapat nilai tambahan",
    ],
    answer: 0,
  }),
  q(4, 7, "situation", "Siti ingin sholat Asar, tetapi di lengannya ada bekas kotoran ayam yang belum dibersihkan. Apa yang harus dilakukan Siti sebelum sholat?", "Salah satu syarat sah sholat adalah badan, pakaian, dan tempat sholat harus suci dari najis.", {
    situationNote: "Lengan baju Siti terkena kotoran najis sebelum sholat.",
    options: [
      "Membersihkan najis dan mengganti pakaian yang suci dulu",
      "Langsung sholat tanpa membersihkannya",
      "Menutupinya dengan buku tulis saja",
      "Menunggu besok pagi",
    ],
    answer: 0,
  }),
  q(4, 8, "mc", "Saat sholat, umat Islam di seluruh dunia menghadap ke arah …", "Menghadap kiblat (Ka'bah di Mekah) adalah salah satu syarat sah sholat.", {
    options: ["Kiblat (Ka'bah)", "Sekolah terdekat", "Rumah teman", "Matahari terbit selalu"],
    answer: 0,
  }),
  q(4, 9, "bacaan", "Bacaan dzikir singkat yang sering diucapkan setelah sholat yang artinya 'Aku memohon ampun kepada Allah' adalah …", "Setelah sholat kita membaca istighfar: Astaghfirullāhal-‘aẓīm.", {
    arabicText: "أَسْتَغْفِرُ اللّٰهَ الْعَظِيْمَ",
    latinText: "Astaghfirullāhal-‘aẓīm",
    options: [
      "Astaghfirullāhal-‘aẓīm",
      "Bismillāhi tawakkaltu",
      "Allāhumma bārik lanā",
      "Subḥānaka allāhumma",
    ],
    answer: 0,
  }),
  q(4, 10, "bacaan", "Kalimat tasbih, tahmid, dan takbir yang diucapkan saat berdzikir setelah sholat adalah …", "Setelah sholat kita biasa membaca Subḥānallāh (33x), Alḥamdulillāh (33x), dan Allāhu akbar (33x).", {
    arabicText: "سُبْحَانَ اللّٰهِ • الْحَمْدُ لِلّٰهِ • اللّٰهُ أَكْبَرُ",
    options: [
      "Subḥānallāh, Alḥamdulillāh, Allāhu akbar",
      "Doa bangun tidur saja",
      "Ucapan selamat ulang tahun",
      "Nama-nama hari",
    ],
    answer: 0,
  }),
  q(4, 11, "mc", "Dalam sholat berjamaah, orang yang memimpin sholat disebut imam, sedangkan yang mengikuti di belakang disebut …", "Orang yang mengikuti imam dalam sholat berjamaah disebut makmum.", {
    options: ["Makmum", "Qari", "Muazin", "Musafir"],
    answer: 0,
  }),
  q(4, 12, "order", "Susun langkah persiapan yang benar sebelum memulai sholat!", "Sebelum sholat kita memastikan masuk waktu & suci dari najis, berwudu, menutup aurat, lalu menghadap kiblat.", {
    items: ["Berwudu dengan tertib", "Memakai pakaian suci menutup aurat", "Menghadap kiblat"],
  }),
  q(4, 13, "tf", "Setelah selesai sholat dengan salam, kita langsung berlari meninggalkan sajadah tanpa berdoa.", "Salah! Setelah sholat sebaiknya kita duduk sebentar untuk berdzikir dan berdoa kepada Allah.", {
    options: TF_OPTIONS,
    answer: 1,
  }),
] as const;

export const QUESTIONS_PER_LEVEL = 10;
export const COINS_PER_CORRECT = 10;
export const PETUALANGAN_KEY = "salat3d-petualangan-v2";

export type LevelPlaySummary = {
  levelId: number;
  bestScore: number;
  bestStars: number;
  attempts: number;
  lastPlayedIso: string;
};

export type GameHistoryRecord = {
  id: string;
  studentName: string;
  levelId: number;
  levelName: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  finalScore: number;
  stars: number;
  coinsEarned: number;
  startedAtIso: string;
  finishedAtIso: string;
  durationSeconds: number;
};

export type PetualanganSave = {
  version: 2;
  avatar: AvatarGender;
  studentName: string;
  quality: Quality;
  coins: number;
  totalScore: number;
  completedLevels: number[];
  levelResults: Record<number, LevelPlaySummary>;
  history: GameHistoryRecord[];
};

export const EMPTY_PETUALANGAN_SAVE: PetualanganSave = {
  version: 2,
  avatar: "L",
  studentName: "Ahmad",
  quality: "medium",
  coins: 0,
  totalScore: 0,
  completedLevels: [],
  levelResults: {},
  history: [],
};

export function shuffleList<T>(list: readonly T[], rand = Math.random): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i] as T;
    arr[i] = arr[j] as T;
    arr[j] = tmp;
  }
  return arr;
}

/** Draw QUESTIONS_PER_LEVEL (10) unique, non-repeating questions for a given level. */
export function drawLevelChallenges(levelId: number, rand = Math.random): PetualanganChallenge[] {
  const pool = PETUALANGAN_BANK.filter((item) => item.level === levelId);
  return shuffleList(pool, rand).slice(0, QUESTIONS_PER_LEVEL);
}

export function isChallengeCorrect(challenge: PetualanganChallenge, response: number | string[]): boolean {
  if (challenge.type === "order") {
    if (!Array.isArray(response) || !challenge.items) return false;
    return (
      response.length === challenge.items.length &&
      response.every((val, idx) => val === challenge.items?.[idx])
    );
  }
  return response === challenge.answer;
}

export function starsFromScore(scorePercent: number): number {
  if (scorePercent >= 90) return 3;
  if (scorePercent >= 70) return 2;
  return 1;
}

export function isLevelUnlocked(save: PetualanganSave, levelId: number): boolean {
  if (levelId < 0 || levelId >= PETUALANGAN_LEVELS.length) return false;
  if (levelId === 0) return true;
  return save.completedLevels.includes(levelId - 1);
}

export function allLevelsCompleted(save: PetualanganSave): boolean {
  return PETUALANGAN_LEVELS.every((lvl) => save.completedLevels.includes(lvl.id));
}

export function totalStarsEarned(save: PetualanganSave): number {
  return PETUALANGAN_LEVELS.reduce((sum, lvl) => sum + (save.levelResults[lvl.id]?.bestStars ?? 0), 0);
}

export function getUnlockedBadges(save: PetualanganSave): string[] {
  return PETUALANGAN_LEVELS.filter((lvl) => save.completedLevels.includes(lvl.id)).map((lvl) => lvl.badge);
}

export function getUnlockedAccessories(save: PetualanganSave): string[] {
  return PETUALANGAN_LEVELS.filter((lvl) => save.completedLevels.includes(lvl.id)).map((lvl) => lvl.accessory);
}

export function cleanPetualanganSave(value: unknown): PetualanganSave {
  const v = (value && typeof value === "object" ? value : {}) as Partial<PetualanganSave>;
  const completedSet = new Set<number>();
  const rawCompleted = Array.isArray(v.completedLevels) ? v.completedLevels : [];
  for (let i = 0; i < PETUALANGAN_LEVELS.length; i++) {
    if (!rawCompleted.includes(i)) break;
    completedSet.add(i);
  }
  const completedLevels = [...completedSet];

  const levelResults: Record<number, LevelPlaySummary> = {};
  if (v.levelResults && typeof v.levelResults === "object") {
    for (const lvl of PETUALANGAN_LEVELS) {
      const entry = (v.levelResults as Record<string, Partial<LevelPlaySummary>>)[String(lvl.id)];
      if (entry && typeof entry.bestScore === "number") {
        levelResults[lvl.id] = {
          levelId: lvl.id,
          bestScore: Math.max(0, Math.min(100, Math.round(entry.bestScore))),
          bestStars: Math.max(1, Math.min(3, Math.round(entry.bestStars ?? starsFromScore(entry.bestScore)))),
          attempts: Math.max(1, Math.round(entry.attempts ?? 1)),
          lastPlayedIso: typeof entry.lastPlayedIso === "string" ? entry.lastPlayedIso : new Date().toISOString(),
        };
      }
    }
  }

  const history: GameHistoryRecord[] = Array.isArray(v.history)
    ? v.history
        .filter(
          (h): h is GameHistoryRecord =>
            !!h &&
            typeof h === "object" &&
            typeof h.id === "string" &&
            typeof h.levelId === "number" &&
            typeof h.finalScore === "number",
        )
        .slice(0, 40)
    : [];

  return {
    version: 2,
    avatar: v.avatar === "P" ? "P" : "L",
    studentName:
      typeof v.studentName === "string" && v.studentName.trim().length > 0
        ? v.studentName.trim().slice(0, 40)
        : "Ahmad",
    quality: v.quality === "low" || v.quality === "high" ? v.quality : "medium",
    coins: typeof v.coins === "number" && Number.isFinite(v.coins) ? Math.max(0, Math.round(v.coins)) : 0,
    totalScore:
      typeof v.totalScore === "number" && Number.isFinite(v.totalScore)
        ? Math.max(0, Math.round(v.totalScore))
        : 0,
    completedLevels,
    levelResults,
    history,
  };
}

export function recordLevelCompletion(
  save: PetualanganSave,
  params: {
    levelId: number;
    totalQuestions: number;
    correctCount: number;
    wrongCount: number;
    coinsEarned: number;
    startedAtIso: string;
    finishedAtIso: string;
    durationSeconds: number;
  },
): PetualanganSave {
  const level = PETUALANGAN_LEVELS[params.levelId];
  if (!level || !isLevelUnlocked(save, params.levelId)) return save;

  const total = Math.max(1, params.totalQuestions);
  const clampedCorrect = Math.max(0, Math.min(total, params.correctCount));
  const finalScore = Math.round((clampedCorrect / total) * 100);
  const stars = starsFromScore(finalScore);

  const prevResult = save.levelResults[params.levelId];
  const nextCompleted = save.completedLevels.includes(params.levelId)
    ? save.completedLevels
    : [...save.completedLevels, params.levelId];

  const nextResults: Record<number, LevelPlaySummary> = {
    ...save.levelResults,
    [params.levelId]: {
      levelId: params.levelId,
      bestScore: Math.max(prevResult?.bestScore ?? 0, finalScore),
      bestStars: Math.max(prevResult?.bestStars ?? 0, stars),
      attempts: (prevResult?.attempts ?? 0) + 1,
      lastPlayedIso: params.finishedAtIso,
    },
  };

  const totalBestScore = Object.values(nextResults).reduce((sum, r) => sum + r.bestScore, 0);

  const record: GameHistoryRecord = {
    id: `${params.levelId}-${params.finishedAtIso}-${Math.random().toString(36).slice(2, 7)}`,
    studentName: save.studentName || "Siswa",
    levelId: params.levelId,
    levelName: level.name,
    totalQuestions: total,
    correctCount: clampedCorrect,
    wrongCount: Math.max(0, params.wrongCount),
    finalScore,
    stars,
    coinsEarned: Math.max(0, params.coinsEarned),
    startedAtIso: params.startedAtIso,
    finishedAtIso: params.finishedAtIso,
    durationSeconds: Math.max(1, Math.round(params.durationSeconds)),
  };

  return cleanPetualanganSave({
    ...save,
    coins: save.coins + Math.max(0, params.coinsEarned),
    totalScore: totalBestScore,
    completedLevels: nextCompleted,
    levelResults: nextResults,
    history: [record, ...save.history].slice(0, 40),
  });
}

export function formatDurationId(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return m > 0 ? `${m}m ${rem}d` : `${rem} detik`;
}
