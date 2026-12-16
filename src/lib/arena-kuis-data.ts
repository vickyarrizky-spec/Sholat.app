export type QuizChallengeCode = "A" | "B" | "C" | "D" | "E" | "F" | "G";

export type QuizChallengeKind =
  | "match_pose" // A. Mencocokkan gambar gerakan sholat dengan nama gerakannya
  | "mc" // B. Pilihan ganda A, B, C, D
  | "tf" // C. Benar atau salah
  | "order_pose" // D. Menyusun urutan gerakan sholat menggunakan gambar
  | "pick_image" // E. Memilih gambar yang sesuai dengan pertanyaan
  | "statement" // F. Menentukan pernyataan yang benar tentang sholat
  | "final_mix"; // G. Tantangan final berupa soal campuran

export type PrayerPoseArtworkKey =
  | "berdiri"
  | "takbir"
  | "sedekap"
  | "rukuk"
  | "iktidal"
  | "sujud"
  | "duduk"
  | "tasyahud"
  | "salam";

export type MateriTopic =
  | "Mengenal Sholat"
  | "Syarat Wajib & Sah"
  | "Gerakan Sholat"
  | "Bacaan Sholat"
  | "Rukun Sholat"
  | "Sunnah Sholat";

export type QuizPoseOption = {
  id: string;
  label: string;
  pose: PrayerPoseArtworkKey;
};

export type ArenaQuestion = {
  id: string;
  code: QuizChallengeCode;
  kind: QuizChallengeKind;
  topic: MateriTopic;
  prompt: string;
  pose?: PrayerPoseArtworkKey;
  options?: string[];
  poseOptions?: QuizPoseOption[];
  correctIndex?: number;
  orderItems?: QuizPoseOption[];
  explanation: string;
};

export const CHALLENGE_LABELS: Record<QuizChallengeCode, string> = {
  A: "A. Cocokkan Gambar Gerakan",
  B: "B. Pilihan Ganda A, B, C, D",
  C: "C. Benar atau Salah",
  D: "D. Susun Urutan Gambar",
  E: "E. Pilih Gambar yang Sesuai",
  F: "F. Tentukan Pernyataan Benar",
  G: "G. Tantangan Final Campuran",
};

export const ARENA_QUESTIONS: ArenaQuestion[] = [
  // A. Mencocokkan gambar gerakan sholat dengan nama gerakannya
  {
    id: "arena-a1",
    code: "A",
    kind: "match_pose",
    topic: "Gerakan Sholat",
    prompt: "Perhatikan gambar gerakan sholat di layar. Nama gerakan ini adalah …",
    pose: "rukuk",
    options: ["Iktidal", "Rukuk", "Sujud", "Takbiratul Ihram"],
    correctIndex: 1,
    explanation: "Punggung membungkuk rata dan kedua tangan memegang lutut adalah gerakan Rukuk.",
  },
  {
    id: "arena-a2",
    code: "A",
    kind: "match_pose",
    topic: "Gerakan Sholat",
    prompt: "Cocokkan gambar gerakan sholat di samping dengan nama yang tepat!",
    pose: "takbir",
    options: ["Takbiratul Ihram", "Bersedekap", "Salam ke Kanan", "Duduk di Antara Dua Sujud"],
    correctIndex: 0,
    explanation: "Mengangkat kedua tangan sejajar telinga/bahu menghadap kiblat saat memulai sholat disebut Takbiratul Ihram.",
  },
  {
    id: "arena-a3",
    code: "A",
    kind: "match_pose",
    topic: "Gerakan Sholat",
    prompt: "Lihat posisi dahi, telapak tangan, dan lutut pada gambar. Gerakan apakah ini?",
    pose: "sujud",
    options: ["Rukuk", "Duduk Tasyahud", "Sujud", "Bersedekap"],
    correctIndex: 2,
    explanation: "Menempelkan dahi, hidung, kedua telapak tangan, kedua lutut, dan ujung jari kaki ke lantai adalah gerakan Sujud.",
  },

  // B. Pilihan ganda A, B, C, D
  {
    id: "arena-b1",
    code: "B",
    kind: "mc",
    topic: "Mengenal Sholat",
    prompt: "Sholat fardhu yang dikerjakan pada waktu pagi sebelum matahari terbit dan berjumlah 2 rakaat adalah …",
    options: ["Sholat Subuh", "Sholat Zuhur", "Sholat Asar", "Sholat Isya"],
    correctIndex: 0,
    explanation: "Sholat Subuh dikerjakan di awal pagi sebelum terbit matahari sebanyak 2 rakaat.",
  },
  {
    id: "arena-b2",
    code: "B",
    kind: "mc",
    topic: "Bacaan Sholat",
    prompt: "Bacaan “Subḥāna rabbiyal-‘aẓīmi wa biḥamdih” dibaca ketika melakukan gerakan …",
    options: ["Sujud", "Rukuk", "Iktidal", "Tasyahud Akhir"],
    correctIndex: 1,
    explanation: "Tasbih ‘Subḥāna rabbiyal-‘aẓīmi wa biḥamdih’ dibaca dengan tenang ketika rukuk.",
  },
  {
    id: "arena-b3",
    code: "B",
    kind: "mc",
    topic: "Rukun Sholat",
    prompt: "Surah dalam Al-Qur’an yang wajib dibaca pada setiap rakaat sholat sebagai rukun sholat adalah …",
    options: ["Surah An-Nas", "Surah Al-Ikhlas", "Surah Al-Fatihah", "Surah Al-Kautsar"],
    correctIndex: 2,
    explanation: "Membaca Surah Al-Fatihah pada setiap rakaat termasuk rukun sholat yang wajib dikerjakan.",
  },

  // C. Benar atau salah
  {
    id: "arena-c1",
    code: "C",
    kind: "tf",
    topic: "Syarat Wajib & Sah",
    prompt: "Menghadap kiblat serta suci badan, pakaian, dan tempat dari najis termasuk syarat sah sholat.",
    options: ["Benar", "Salah"],
    correctIndex: 0,
    explanation: "Benar. Sebelum sholat, kita wajib suci dari hadas dan najis, menutup aurat, sudah masuk waktu, dan menghadap kiblat.",
  },
  {
    id: "arena-c2",
    code: "C",
    kind: "tf",
    topic: "Rukun Sholat",
    prompt: "Saat melakukan iktidal atau rukuk, kita boleh bergerak cepat-cepat tanpa tumakninah (tenang sejenak).",
    options: ["Benar", "Salah"],
    correctIndex: 1,
    explanation: "Salah. Tumakninah (tenang sejenak pada setiap gerakan) termasuk rukun sholat agar sholat sah dan khusyuk.",
  },
  {
    id: "arena-c3",
    code: "C",
    kind: "tf",
    topic: "Mengenal Sholat",
    prompt: "Jumlah rakaat sholat Magrib adalah 4 rakaat dan sholat Isya adalah 3 rakaat.",
    options: ["Benar", "Salah"],
    correctIndex: 1,
    explanation: "Salah. Yang benar, sholat Magrib berjumlah 3 rakaat sedangkan sholat Isya berjumlah 4 rakaat.",
  },

  // D. Menyusun urutan gerakan sholat menggunakan gambar
  {
    id: "arena-d1",
    code: "D",
    kind: "order_pose",
    topic: "Gerakan Sholat",
    prompt: "Susun 4 gambar gerakan sholat berikut menjadi urutan yang benar dari awal rakaat!",
    orderItems: [
      { id: "d1-takbir", label: "Takbiratul Ihram", pose: "takbir" },
      { id: "d1-sedekap", label: "Bersedekap", pose: "sedekap" },
      { id: "d1-rukuk", label: "Rukuk", pose: "rukuk" },
      { id: "d1-iktidal", label: "Iktidal", pose: "iktidal" },
    ],
    explanation: "Urutan yang benar adalah: Takbiratul Ihram → Bersedekap → Rukuk → Iktidal.",
  },
  {
    id: "arena-d2",
    code: "D",
    kind: "order_pose",
    topic: "Rukun Sholat",
    prompt: "Susun urutan gerakan sholat mulai dari bangun rukuk hingga akhir sholat!",
    orderItems: [
      { id: "d2-iktidal", label: "Iktidal", pose: "iktidal" },
      { id: "d2-sujud", label: "Sujud", pose: "sujud" },
      { id: "d2-duduk", label: "Duduk Antara Dua Sujud", pose: "duduk" },
      { id: "d2-salam", label: "Salam", pose: "salam" },
    ],
    explanation: "Setelah Iktidal kita turun Sujud, kemudian Duduk di Antara Dua Sujud, dan di akhir rakaat terakhir mengucap Salam.",
  },

  // E. Memilih gambar yang sesuai dengan pertanyaan
  {
    id: "arena-e1",
    code: "E",
    kind: "pick_image",
    topic: "Gerakan Sholat",
    prompt: "Pilih gambar yang menunjukkan posisi Bersedekap (tangan kanan di atas tangan kiri di depan dada)!",
    poseOptions: [
      { id: "e1-a", label: "Pilihan A", pose: "takbir" },
      { id: "e1-b", label: "Pilihan B", pose: "sedekap" },
      { id: "e1-c", label: "Pilihan C", pose: "rukuk" },
      { id: "e1-d", label: "Pilihan D", pose: "iktidal" },
    ],
    correctIndex: 1,
    explanation: "Gambar B menunjukkan posisi berdiri tegak sambil bersedekap di depan dada.",
  },
  {
    id: "arena-e2",
    code: "E",
    kind: "pick_image",
    topic: "Sunnah Sholat",
    prompt: "Manakah gambar gerakan Duduk Tasyahud Akhir dengan jari telunjuk kanan menunjuk?",
    poseOptions: [
      { id: "e2-a", label: "Pilihan A", pose: "sujud" },
      { id: "e2-b", label: "Pilihan B", pose: "berdiri" },
      { id: "e2-c", label: "Pilihan C", pose: "tasyahud" },
      { id: "e2-d", label: "Pilihan D", pose: "salam" },
    ],
    correctIndex: 2,
    explanation: "Gambar C memperlihatkan duduk tasyahud dengan jari telunjuk kanan mengarah ke depan saat membaca syahadat.",
  },

  // F. Menentukan pernyataan yang benar tentang sholat
  {
    id: "arena-f1",
    code: "F",
    kind: "statement",
    topic: "Sunnah Sholat",
    prompt: "Tentukan manakah pernyataan yang BENAR tentang amalan sunnah dalam sholat!",
    options: [
      "Membaca Doa Iftitah setelah Takbiratul Ihram sebelum Al-Fatihah termasuk sunnah sholat.",
      "Membaca Surah Al-Fatihah boleh diganti seluruhnya dengan doa iftitah saja.",
      "Mengucap salam pertama ke kanan adalah amalan sunnah yang boleh ditinggalkan.",
      "Berdiri bagi yang mampu termasuk sunnah sholat saja.",
    ],
    correctIndex: 0,
    explanation: "Doa Iftitah, bersedekap, membaca surah pendek, dan tasbih rukuk/sujud termasuk sunnah sholat. Al-Fatihah, berdiri, dan salam pertama adalah rukun sholat.",
  },
  {
    id: "arena-f2",
    code: "F",
    kind: "statement",
    topic: "Syarat Wajib & Sah",
    prompt: "Pilih pernyataan yang BENAR tentang syarat wajib dan syarat sah sholat!",
    options: [
      "Anak yang belum balig dilarang belajar dan berlatih sholat.",
      "Sholat boleh dikerjakan sebelum waktunya masuk asal sedang senggang.",
      "Beragama Islam, balig, dan berakal sehat adalah syarat wajib sholat.",
      "Pakaian yang terkena najis tidak perlu dibersihkan sebelum sholat.",
    ],
    correctIndex: 2,
    explanation: "Syarat wajib sholat antara lain beragama Islam, sudah balig, dan berakal sehat. Anak kelas II SD sangat dianjurkan berlatih sholat sejak dini.",
  },

  // G. Tantangan final berupa soal campuran
  {
    id: "arena-g1",
    code: "G",
    kind: "final_mix",
    topic: "Bacaan Sholat",
    prompt: "TANTANGAN FINAL: Saat posisi pada gambar ini, bacaan apakah yang kita ucapkan?",
    pose: "iktidal",
    options: [
      "Sami‘allāhu liman ḥamidah, rabbanā lakal-ḥamd",
      "Subḥāna rabbiyal-a‘lā wa biḥamdih",
      "Rabbigfir lī war-ḥamnī wajburnī",
      "At-taḥiyyātul-mubārakātuṣ-ṣalawāt",
    ],
    correctIndex: 0,
    explanation: "Gambar menunjukkan gerakan Iktidal (bangkit dari rukuk), dan bacaannya adalah ‘Sami‘allāhu liman ḥamidah, rabbanā lakal-ḥamd’.",
  },
  {
    id: "arena-g2",
    code: "G",
    kind: "final_mix",
    topic: "Rukun Sholat",
    prompt: "TANTANGAN FINAL: Ahmad lupa berwudu sebelum sholat, padahal ia sudah membaca Al-Fatihah dan rukuk dengan tenang. Bagaimana hukum sholat Ahmad?",
    options: [
      "Tetap sah karena bacaannya bagus",
      "Tidak sah, harus berwudu dulu lalu mengulang sholat",
      "Sah jika dilanjutkan dengan doa qunut",
      "Cukup salam saja di akhir",
    ],
    correctIndex: 1,
    explanation: "Suci dari hadas kecil dengan berwudu adalah syarat sah sholat. Jika belum berwudu, sholat tidak sah sehingga wajib berwudu lalu sholat kembali.",
  },
];

export const ALL_CHALLENGE_CODES: QuizChallengeCode[] = ["A", "B", "C", "D", "E", "F", "G"];
