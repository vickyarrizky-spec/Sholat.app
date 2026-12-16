import type { PoseKey } from "@/lib/salat-data";

export type MateriAccent = "sky" | "mint" | "cream" | "orange";

export type PoinBelajar = {
  judul: string;
  isi: string;
  ikon: string;
};

export type RukunItem = {
  nomor: number;
  nama: string;
  penjelasan: string;
  poseFrom: PoseKey;
  poseTo: PoseKey;
  pointing?: boolean | undefined;
};

export type WaktuSholatItem = {
  nama: string;
  rakaat: number;
  waktu: string;
};

export type MateriItem = {
  id: string;
  nomor: string;
  judul: string;
  subjudul: string;
  ikon: string;
  accent: MateriAccent;
  poseFrom: PoseKey;
  poseTo: PoseKey;
  poseAlt?: PoseKey | undefined;
  pointing?: boolean | undefined;
  kalimatPembuka: string;
  pengantar: string;
  poinBelajar: PoinBelajar[];
  waktuSholat?: WaktuSholatItem[] | undefined;
  rukun13?: RukunItem[] | undefined;
  contohJudul: string;
  contohKeterangan: string;
  contohLangkah: string[];
  tahukahKamu: string;
  rangkuman: string[];
};

export const WAKTU_SHOLAT_LIMA: WaktuSholatItem[] = [
  { nama: "Subuh", rakaat: 2, waktu: "Fajar hingga terbit matahari" },
  { nama: "Zuhur", rakaat: 4, waktu: "Tengah hari saat matahari condong" },
  { nama: "Asar", rakaat: 4, waktu: "Sore hari" },
  { nama: "Magrib", rakaat: 3, waktu: "Saat matahari terbenam" },
  { nama: "Isya", rakaat: 4, waktu: "Malam hari hingga terbit fajar" },
];

export const RUKUN_SHOLAT_13: RukunItem[] = [
  {
    nomor: 1,
    nama: "Niat",
    penjelasan: "Menyengaja sholat di dalam hati karena Allah, bersamaan saat takbiratul ihram.",
    poseFrom: "stand",
    poseTo: "takbir",
  },
  {
    nomor: 2,
    nama: "Berdiri bagi yang mampu",
    penjelasan: "Berdiri tegak menghadap kiblat. Jika sakit, boleh duduk atau berbaring sesuai kemampuan.",
    poseFrom: "stand",
    poseTo: "stand",
  },
  {
    nomor: 3,
    nama: "Takbiratul ihram",
    penjelasan: "Mengucapkan “Allāhu akbar” sebagai tanda dimulainya sholat.",
    poseFrom: "stand",
    poseTo: "takbir",
  },
  {
    nomor: 4,
    nama: "Membaca Surah Al-Fatihah",
    penjelasan: "Membaca Surah Al-Fatihah dengan tartil pada setiap rakaat sholat.",
    poseFrom: "takbir",
    poseTo: "sedekap",
  },
  {
    nomor: 5,
    nama: "Rukuk dengan tuma'ninah",
    penjelasan: "Membungkukkan badan hingga punggung rata, tangan memegang lutut, lalu diam tenang sejenak.",
    poseFrom: "sedekap",
    poseTo: "rukuk",
  },
  {
    nomor: 6,
    nama: "I'tidal dengan tuma'ninah",
    penjelasan: "Bangun dari rukuk hingga berdiri tegak kembali dan diam tenang sejenak.",
    poseFrom: "rukuk",
    poseTo: "iktidal",
  },
  {
    nomor: 7,
    nama: "Sujud dengan tuma'ninah",
    penjelasan: "Menempelkan dahi, hidung, dua telapak tangan, dua lutut, dan ujung jari kaki ke lantai dengan tenang.",
    poseFrom: "iktidal",
    poseTo: "sujud",
  },
  {
    nomor: 8,
    nama: "Duduk di antara dua sujud dengan tuma'ninah",
    penjelasan: "Duduk tenang sejenak setelah sujud pertama sebelum melakukan sujud kedua.",
    poseFrom: "sujud",
    poseTo: "duduk",
  },
  {
    nomor: 9,
    nama: "Duduk tasyahud akhir",
    penjelasan: "Duduk pada rakaat terakhir untuk membaca tasyahud akhir dan salawat Nabi.",
    poseFrom: "sujud",
    poseTo: "duduk",
    pointing: true,
  },
  {
    nomor: 10,
    nama: "Membaca tasyahud akhir",
    penjelasan: "Membaca bacaan at-taḥiyyāt hingga dua kalimat syahadat dengan jari telunjuk kanan menunjuk.",
    poseFrom: "sujud",
    poseTo: "duduk",
    pointing: true,
  },
  {
    nomor: 11,
    nama: "Membaca salawat Nabi pada tasyahud akhir",
    penjelasan: "Membaca salawat kepada Nabi Muhammad saw. setelah syahadat pada tasyahud akhir.",
    poseFrom: "duduk",
    poseTo: "duduk",
    pointing: true,
  },
  {
    nomor: 12,
    nama: "Mengucapkan salam pertama",
    penjelasan: "Mengucapkan “Assalāmu ‘alaikum wa raḥmatullāh” sambil menoleh ke kanan.",
    poseFrom: "duduk",
    poseTo: "salamR",
  },
  {
    nomor: 13,
    nama: "Tertib",
    penjelasan: "Mengerjakan seluruh rukun sholat secara berurutan dari niat hingga salam.",
    poseFrom: "salamR",
    poseTo: "stand",
  },
];

export const MATERI_LIST: MateriItem[] = [
  {
    id: "mengenal-sholat",
    nomor: "01",
    judul: "Mengenal Sholat",
    subjudul: "Arti sholat, sholat fardhu lima waktu, dan keutamaannya",
    ikon: "🕌",
    accent: "sky",
    poseFrom: "stand",
    poseTo: "takbir",
    kalimatPembuka: "Assalamu'alaikum, Sahabat Sholat! Yuk kenali ibadah yang paling Allah cintai!",
    pengantar: "Sholat adalah tiang agama Islam. Setiap hari anak muslim sholat lima waktu dengan hati gembira.",
    poinBelajar: [
      {
        judul: "Apa itu Sholat?",
        isi: "Sholat adalah ibadah menghadap Allah berupa ucapan dan gerakan khusus, dimulai dengan takbiratul ihram dan diakhiri dengan salam.",
        ikon: "✨",
      },
      {
        judul: "Apa itu Sholat Fardhu?",
        isi: "Sholat fardhu adalah sholat yang wajib dikerjakan oleh setiap muslim. Jumlahnya ada lima waktu dalam sehari semalam.",
        ikon: "⏰",
      },
      {
        judul: "Manfaat & Keutamaan Sholat",
        isi: "Sholat membuat hati tenang, melatih disiplin waktu, mendekatkan diri kepada Allah, dan menjauhkan kita dari perbuatan buruk.",
        ikon: "💚",
      },
    ],
    waktuSholat: WAKTU_SHOLAT_LIMA,
    contohJudul: "Contoh di Rumah: Rajin Sholat Tepat Waktu",
    contohKeterangan: "Saat azan berkumandang, anak saleh segera menghentikan permainan, lalu berwudu dan bersiap sholat.",
    contohLangkah: [
      "Mendengar azan, segera merapikan mainan atau buku.",
      "Berwudu dengan tertib dan memakai pakaian sholat yang bersih.",
      "Sholat lima waktu sehari berjumlah total 17 rakaat.",
    ],
    tahukahKamu: "Total rakaat sholat fardhu sehari semalam adalah 17 rakaat: Subuh 2, Zuhur 4, Asar 4, Magrib 3, dan Isya 4.",
    rangkuman: [
      "Sholat diawali takbiratul ihram dan diakhiri dengan salam.",
      "Sholat fardhu ada 5 waktu: Subuh, Zuhur, Asar, Magrib, dan Isya.",
      "Anak rajin sholat hidupnya disiplin, tenang, dan disayang Allah.",
    ],
  },
  {
    id: "syarat-wajib",
    nomor: "02",
    judul: "Syarat Wajib Sholat",
    subjudul: "Siapa saja yang wajib melaksanakan sholat?",
    ikon: "📜",
    accent: "mint",
    poseFrom: "stand",
    poseTo: "sedekap",
    kalimatPembuka: "Siapa yang sudah wajib sholat? Mari kita pelajari syarat wajib sholat!",
    pengantar: "Syarat wajib adalah hal-hal yang membuat seseorang wajib mengerjakan sholat. Anak kelas II SD perlu berlatih sejak dini.",
    poinBelajar: [
      {
        judul: "Pengertian Syarat Wajib",
        isi: "Syarat wajib adalah syarat yang menjadikan seseorang terkena kewajiban sholat lima waktu.",
        ikon: "📌",
      },
      {
        judul: "1. Beragama Islam",
        isi: "Sholat hanya diwajibkan bagi orang yang beragama Islam (muslim dan muslimah).",
        ikon: "☪️",
      },
      {
        judul: "2. Sudah Balig",
        isi: "Balig artinya sudah cukup umur atau dewasa menurut Islam. Walau belum balig, anak usia 7 tahun sudah dilatih rajin sholat.",
        ikon: "🌱",
      },
      {
        judul: "3. Berakal Sehat",
        isi: "Wajib atas orang yang sadar dan sehat akalnya, bukan orang yang hilang akal.",
        ikon: "🧠",
      },
      {
        judul: "4. Suci dari Haid dan Nifas",
        isi: "Bagi perempuan dewasa, kewajiban sholat berlaku ketika dalam keadaan suci dari haid dan nifas.",
        ikon: "🌸",
      },
    ],
    contohJudul: "Contoh Sehari-hari: Berlatih Sejak Kelas II SD",
    contohKeterangan: "Siswa kelas II SD berumur 7–8 tahun sudah beragama Islam dan berakal sehat, sehingga sangat bagus membiasakan sholat setiap hari.",
    contohLangkah: [
      "Berlatih sholat lima waktu bersama ayah dan ibu di rumah.",
      "Jika melihat adik kecil belum mengerti sholat, kita beri contoh yang baik.",
      "Membiasakan sholat sejak kecil agar terasa ringan saat sudah balig.",
    ],
    tahukahKamu: "Rasulullah saw. menganjurkan orang tua mengajak anak belajar sholat sejak usia 7 tahun agar terbiasa mencintai sholat.",
    rangkuman: [
      "Syarat wajib sholat ada 4: Islam, balig, berakal sehat, serta suci dari haid dan nifas bagi perempuan.",
      "Anak muslim kelas II SD mulai rajin berlatih sholat setiap hari.",
    ],
  },
  {
    id: "syarat-sah",
    nomor: "03",
    judul: "Syarat Sah Sholat",
    subjudul: "Persiapan agar sholat kita diterima dan sah",
    ikon: "🧼",
    accent: "cream",
    poseFrom: "stand",
    poseTo: "stand",
    kalimatPembuka: "Sebelum bertakbir, yuk periksa apakah semua syarat sah sholat sudah siap!",
    pengantar: "Syarat sah adalah hal-hal yang harus dipenuhi sebelum dan selama sholat agar sholat dianggap sah.",
    poinBelajar: [
      {
        judul: "1. Suci dari Hadas",
        isi: "Harus suci dari hadas kecil dengan berwudu, dan suci dari hadas besar dengan mandi wajib.",
        ikon: "💧",
      },
      {
        judul: "2. Suci Badan, Pakaian, dan Tempat",
        isi: "Badan, baju koko/mukena, dan sajadah harus bersih dari najis seperti air kencing atau kotoran hewan.",
        ikon: "👕",
      },
      {
        judul: "3. Menutup Aurat",
        isi: "Aurat laki-laki dari pusar sampai lutut. Aurat perempuan seluruh tubuh kecuali wajah dan kedua telapak tangan.",
        ikon: "🧕",
      },
      {
        judul: "4. Sudah Masuk Waktu Sholat",
        isi: "Sholat dikerjakan setelah waktunya masuk, misalnya mendengar azan atau melihat jadwal waktu sholat.",
        ikon: "🕰️",
      },
      {
        judul: "5. Menghadap Kiblat",
        isi: "Menghadapkan dada dan sajadah ke arah kiblat, yaitu arah Ka'bah di Makkah.",
        ikon: "🧭",
      },
    ],
    contohJudul: "Contoh Persiapan Sebelum Sholat",
    contohKeterangan: "Perhatikan kesiapan diri sebelum mulai berdiri di atas sajadah.",
    contohLangkah: [
      "Berwudu dengan air bersih dan membasuh anggota wudu secara sempurna.",
      "Memakai peci, baju koko bersih, dan sarung (untuk laki-laki) atau mukena bersih (untuk perempuan).",
      "Menggelar sajadah menghadap arah kiblat setelah masuk waktu sholat.",
    ],
    tahukahKamu: "Perbedaan syarat wajib dan syarat sah: syarat wajib menentukan siapa yang wajib sholat, sedangkan syarat sah menentukan sah atau tidaknya sholat kita.",
    rangkuman: [
      "Ada 5 syarat sah sholat: suci dari hadas; suci badan, pakaian, dan tempat dari najis; menutup aurat; masuk waktu; dan menghadap kiblat.",
      "Jika satu syarat sah belum terpenuhi, sholatnya belum sah.",
    ],
  },
  {
    id: "rukun-sholat",
    nomor: "04",
    judul: "Rukun Sholat",
    subjudul: "13 rukun sholat berurutan beserta ilustrasi gerakannya",
    ikon: "⭐",
    accent: "orange",
    poseFrom: "stand",
    poseTo: "rukuk",
    kalimatPembuka: "Ayo pelajari 13 rukun sholat secara berurutan bersama animasi 3D!",
    pengantar: "Rukun sholat adalah bagian pokok dalam sholat yang wajib dilakukan berurutan. Jika ada rukun yang tertinggal, sholatnya tidak sah.",
    poinBelajar: [
      {
        judul: "Apa itu Rukun Sholat?",
        isi: "Rukun adalah gerakan dan bacaan wajib di dalam sholat. Menurut fikih mazhab Syafi'i yang dipelajari di sekolah, ada 13 rukun sholat.",
        ikon: "📋",
      },
      {
        judul: "Apa itu Tuma'ninah?",
        isi: "Tuma'ninah berarti diam tenang sejenak pada gerakan rukuk, i'tidal, sujud, dan duduk di antara dua sujud—tidak terburu-buru.",
        ikon: "🕊️",
      },
      {
        judul: "Niat Termasuk Rukun Sholat",
        isi: "Niat berada di dalam hati bersamaan saat mengucapkan takbiratul ihram pertama.",
        ikon: "💚",
      },
    ],
    rukun13: RUKUN_SHOLAT_13,
    contohJudul: "Contoh Saat Sholat: Tenang & Berurutan",
    contohKeterangan: "Pilih nomor 1 sampai 13 di atas untuk melihat langsung gerakan 3D setiap rukun sholat.",
    contohLangkah: [
      "Mulai dari berdiri tegak dan berniat di hati saat takbiratul ihram.",
      "Berhenti sejenak dengan tenang setiap kali rukuk, i'tidal, sujud, dan duduk.",
      "Akhiri sholat dengan tasyahud akhir, salawat, dan salam pertama ke kanan.",
    ],
    tahukahKamu: "Salam pertama ke arah kanan termasuk rukun sholat, sedangkan salam kedua ke arah kiri termasuk sunnah sholat.",
    rangkuman: [
      "Rukun sholat ada 13 dan harus dikerjakan secara tertib (berurutan).",
      "Niat, Al-Fatihah, rukuk, sujud, tasyahud akhir, salawat, dan salam pertama adalah bagian dari 13 rukun.",
      "Selalu jaga tuma'ninah agar sholat terasa khusyuk dan sah.",
    ],
  },
  {
    id: "sunnah-sholat",
    nomor: "05",
    judul: "Sunnah Sholat",
    subjudul: "Amalan baik yang menyempurnakan pahala sholat",
    ikon: "🌟",
    accent: "mint",
    poseFrom: "takbir",
    poseTo: "sedekap",
    kalimatPembuka: "Selain rukun wajib, ada amalan sunnah yang membuat sholat kita makin sempurna!",
    pengantar: "Sunnah sholat adalah amalan yang sangat dianjurkan dalam sholat. Jika dilakukan mendapat pahala tambahan; jika lupa atau tertinggal, sholat tetap sah.",
    poinBelajar: [
      {
        judul: "1. Mengangkat Kedua Tangan",
        isi: "Mengangkat tangan sejajar bahu atau telinga saat takbiratul ihram, saat hendak rukuk, saat i'tidal, dan saat bangkit dari tasyahud awal.",
        ikon: "🙌",
      },
      {
        judul: "2. Bersedekap & Doa Iftitah",
        isi: "Meletakkan tangan kanan di atas pergelangan tangan kiri, lalu membaca doa iftitah sebelum Al-Fatihah.",
        ikon: "🤲",
      },
      {
        judul: "3. Membaca Surah Pendek",
        isi: "Membaca surah atau ayat Al-Qur'an pendek setelah Al-Fatihah pada rakaat pertama dan kedua.",
        ikon: "📖",
      },
      {
        judul: "4. Membaca Tasbih Rukuk & Sujud",
        isi: "Membaca “Subḥāna rabbiyal-‘aẓīmi wa biḥamdih” saat rukuk dan “Subḥāna rabbiyal-a‘lā wa biḥamdih” saat sujud.",
        ikon: "📿",
      },
      {
        judul: "5. Duduk Tasyahud Awal & Sunnah Lainnya",
        isi: "Duduk dan membaca tasyahud awal pada sholat 3 atau 4 rakaat, mengucap āmin setelah Al-Fatihah, mengarahkan pandangan ke tempat sujud, dan salam kedua ke kiri.",
        ikon: "💫",
      },
    ],
    contohJudul: "Contoh Mengamalkan Sunnah Sholat",
    contohKeterangan: "Dengan mengerjakan sunnah sholat, gerakan kita menjadi lebih rapi, khusyuk, dan penuh pahala.",
    contohLangkah: [
      "Berdiri tenang sambil memandang tepat ke arah tempat sujud.",
      "Bersedekap dengan rapi dan membaca doa iftitah pelan-pelan.",
      "Pada rakaat ke-2 sholat Zuhur, Asar, Magrib, dan Isya, duduk tasyahud awal.",
    ],
    tahukahKamu: "Jangan pernah menyamakan rukun dan sunnah: Al-Fatihah adalah rukun (wajib ada), sedangkan doa iftitah dan surah pendek adalah sunnah.",
    rangkuman: [
      "Sunnah sholat menambah pahala dan kesempurnaan sholat.",
      "Contoh sunnah: mengangkat tangan saat takbir, bersedekap, doa iftitah, surah pendek, tasbih rukuk/sujud, tasyahud awal, dan salam kedua.",
    ],
  },
  {
    id: "pembatal-sholat",
    nomor: "06",
    judul: "Hal yang Membatalkan Sholat",
    subjudul: "Hal-hal yang harus dihindari agar sholat tidak batal",
    ikon: "⚠️",
    accent: "sky",
    poseFrom: "stand",
    poseTo: "salamL",
    kalimatPembuka: "Ayo berhati-hati! Kenali hal-hal yang bisa membuat sholat kita batal.",
    pengantar: "Hal yang membatalkan sholat adalah perbuatan atau keadaan yang membuat sholat menjadi tidak sah sehingga harus diulang.",
    poinBelajar: [
      {
        judul: "1. Berhadas & Terkena Najis",
        isi: "Sholat batal jika berhadas (seperti buang angin) atau badan, pakaian, dan tempat terkena najis yang tidak dimaafkan.",
        ikon: "💨",
      },
      {
        judul: "2. Berbicara, Makan, atau Minum Sengaja",
        isi: "Berbicara dengan sengaja di luar bacaan sholat, atau sengaja makan dan minum saat sholat membatalkan sholat.",
        ikon: "🗣️",
      },
      {
        judul: "3. Tertawa Terbahak-bahak",
        isi: "Tertawa hingga mengeluarkan suara keras saat sholat membuat sholat langsung batal.",
        ikon: "😆",
      },
      {
        judul: "4. Banyak Bergerak Berturut-turut",
        isi: "Melakukan banyak gerakan besar berturut-turut tanpa keperluan (seperti menoleh berulang kali atau bermain-main).",
        ikon: "🏃",
      },
      {
        judul: "5. Terbuka Aurat & Berpaling dari Kiblat",
        isi: "Sholat batal jika aurat terbuka dan tidak segera ditutup, atau memutar badan membelakangi arah kiblat.",
        ikon: "🧭",
      },
      {
        judul: "6. Meninggalkan Rukun dengan Sengaja",
        isi: "Sengaja melewatkan rukun sholat (seperti tidak membaca Al-Fatihah atau tidak sujud) membuat sholat batal.",
        ikon: "🚫",
      },
    ],
    contohJudul: "Contoh Sikap Baik Saat Sholat Berjamaah",
    contohKeterangan: "Saat sholat berjamaah bersama teman di musala sekolah, kita harus tenang dan fokus.",
    contohLangkah: [
      "Tidak mengajak teman mengobrol atau bercanda saat sudah takbir.",
      "Menjaga sarung atau mukena tetap rapi menutup aurat.",
      "Jika batal karena buang angin, tenang keluar barisan, berwudu lagi, lalu mengulang sholat.",
    ],
    tahukahKamu: "Jika tiba-tiba merasa ingin tertawa saat sholat, tahan dengan tenang dan ingat bahwa kita sedang menghadap Allah Yang Maha Melihat.",
    rangkuman: [
      "Sholat batal karena berhadas, terkena najis, bicara/makan/minum sengaja, tertawa keras, banyak bergerak berturut-turut, terbuka aurat tanpa segera ditutup, berpaling dari kiblat, atau meninggalkan rukun sengaja.",
      "Jaga kekhusyukan dan ketenangan sejak takbir hingga salam.",
    ],
  },
];

export const materiById = (id: string): MateriItem | undefined =>
  MATERI_LIST.find((m) => m.id === id);
