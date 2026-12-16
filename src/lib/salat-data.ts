export type Pose = {
  rootY: number;
  torso: number;
  thigh: number;
  knee: number;
  shoulder: number;
  armIn: number;
  elbow: number;
  head: number;
  headTurn: number;
  forward: number;
};

const stand: Pose = { rootY: 0.9, torso: 0, thigh: 0, knee: 0, shoulder: 0, armIn: 0, elbow: 0, head: 0, headTurn: 0, forward: 0 };
const sit: Pose = { rootY: 0.2, torso: 0, thigh: -1.5, knee: 2.95, shoulder: -0.25, armIn: 0, elbow: -1.05, head: 0.15, headTurn: 0, forward: 0 };

export const POSES = {
  stand,
  takbir: { ...stand, shoulder: -0.35, armIn: 0.15, elbow: -2.35 },
  sedekap: { ...stand, shoulder: -0.35, armIn: 0.55, elbow: -1.75, head: 0.2 },
  rukuk: { ...stand, torso: 1.5, shoulder: -1.15, head: -0.1, thigh: 0.05 },
  iktidal: { ...stand },
  sujud: { rootY: 0.45, torso: 1.95, thigh: -0.45, knee: 2.05, shoulder: -1.95, armIn: 0.1, elbow: 0.1, head: 0.2, headTurn: 0, forward: 0 },
  duduk: sit,
  salamR: { ...sit, headTurn: -1.0 },
  salamL: { ...sit, headTurn: 1.0 },
} satisfies Record<string, Pose>;

export type PoseKey = keyof typeof POSES;

export type Bacaan = {
  id: string;
  judul: string;
  arab: string;
  latin: string;
  arti: string;
};

export const BACAAN: Bacaan[] = [
  {
    id: "takbir",
    judul: "Takbiratul Ihram",
    arab: "اللّٰهُ أَكْبَرُ",
    latin: "Allāhu akbar",
    arti: "Allah Maha Besar.",
  },
  {
    id: "iftitah",
    judul: "Doa Iftitah",
    arab: "اللّٰهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلّٰهِ كَثِيرًا، وَسُبْحَانَ اللّٰهِ بُكْرَةً وَأَصِيلًا. إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا، وَمَا أَنَا مِنَ الْمُشْرِكِينَ. إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلّٰهِ رَبِّ الْعَالَمِينَ. لَا شَرِيكَ لَهُ، وَبِذٰلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ.",
    latin: "Allāhu akbar kabīrā, wal-ḥamdu lillāhi katsīrā, wa subḥānallāhi bukratan wa aṣīlā. Innī wajjahtu wajhiya lilladzī faṭaras-samāwāti wal-arḍa ḥanīfam muslimaw wa mā ana minal-musyrikīn. Inna ṣalātī wa nusukī wa maḥyāya wa mamātī lillāhi rabbil-'ālamīn. Lā syarīka lahū wa bidzālika umirtu wa ana minal-muslimīn.",
    arti: "Allah Maha Besar dengan sebesar-besarnya, segala puji bagi Allah sebanyak-banyaknya, dan Maha Suci Allah pagi dan petang. Sesungguhnya aku menghadapkan wajahku kepada Tuhan yang menciptakan langit dan bumi dengan lurus dan berserah diri, dan aku bukanlah termasuk orang-orang musyrik. Sesungguhnya sholatku, ibadahku, hidupku, dan matiku hanyalah untuk Allah, Tuhan semesta alam. Tiada sekutu bagi-Nya, demikian itulah aku diperintahkan, dan aku termasuk golongan orang-orang muslim.",
  },
  {
    id: "fatihah",
    judul: "Surah Al-Fatihah",
    arab: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ ۝ اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ ۝ الرَّحْمٰنِ الرَّحِيْمِ ۝ مٰلِكِ يَوْمِ الدِّيْنِ ۝ اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ ۝ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ ۝ صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ ەۙ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّاۤلِّيْنَ",
    latin: "Bismillāhir-raḥmānir-raḥīm. Al-ḥamdu lillāhi rabbil-‘ālamīn. Ar-raḥmānir-raḥīm. Māliki yaumid-dīn. Iyyāka na‘budu wa iyyāka nasta‘īn. Ihdinaṣ-ṣirāṭal-mustaqīm. Ṣirāṭallażīna an‘amta ‘alaihim, gairil-magḍūbi ‘alaihim wa laḍ-ḍāllīn.",
    arti: "Dengan nama Allah Yang Maha Pengasih, Maha Penyayang. Segala puji bagi Allah, Tuhan seluruh alam. Yang Maha Pengasih, Maha Penyayang. Pemilik hari pembalasan. Hanya kepada-Mu kami menyembah dan hanya kepada-Mu kami memohon pertolongan. Tunjukilah kami jalan yang lurus, yaitu jalan orang-orang yang telah Engkau beri nikmat, bukan jalan mereka yang dimurkai dan bukan pula jalan mereka yang sesat.",
  },
  {
    id: "rukuk",
    judul: "Bacaan Rukuk",
    arab: "سُبْحَانَ رَبِّيَ الْعَظِيْمِ وَبِحَمْدِهِ",
    latin: "Subḥāna rabbiyal-‘aẓīmi wa biḥamdih (3x)",
    arti: "Maha Suci Tuhanku Yang Maha Agung dan dengan memuji-Nya.",
  },
  {
    id: "iktidal",
    judul: "Bacaan Iktidal",
    arab: "سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا لَكَ الْحَمْدُ",
    latin: "Sami‘allāhu liman ḥamidah. Rabbanā lakal-ḥamd.",
    arti: "Allah mendengar orang yang memuji-Nya. Ya Tuhan kami, bagi-Mu segala puji.",
  },
  {
    id: "sujud",
    judul: "Bacaan Sujud",
    arab: "سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ",
    latin: "Subḥāna rabbiyal-a‘lā wa biḥamdih (3x)",
    arti: "Maha Suci Tuhanku Yang Maha Tinggi dan dengan memuji-Nya.",
  },
  {
    id: "duduk",
    judul: "Duduk di Antara Dua Sujud",
    arab: "رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاجْبُرْنِيْ وَارْفَعْنِيْ وَارْزُقْنِيْ وَاهْدِنِيْ وَعَافِنِيْ وَاعْفُ عَنِّيْ",
    latin: "Rabbigfir lī, war-ḥamnī, wajburnī, warfa‘nī, warzuqnī, wahdinī, wa ‘āfinī, wa‘fu ‘annī.",
    arti: "Ya Tuhanku, ampunilah aku, sayangilah aku, cukupkanlah aku, angkatlah derajatku, berilah aku rezeki, berilah aku petunjuk, sehatkanlah aku, dan maafkanlah aku.",
  },
  {
    id: "tasyahud",
    judul: "Bacaan Tasyahud",
    arab: "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ ۝ السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ ۝ السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللّٰهِ الصَّالِحِيْنَ ۝ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ",
    latin: "At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh. As-salāmu ‘alaika ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh. As-salāmu ‘alainā wa ‘alā ‘ibādillāhiṣ-ṣāliḥīn. Asyhadu allā ilāha illallāh, wa asyhadu anna Muḥammadar rasūlullāh.",
    arti: "Segala penghormatan, keberkahan, salawat, dan kebaikan hanya milik Allah. Semoga keselamatan, rahmat, dan berkah Allah tercurah kepadamu wahai Nabi. Semoga keselamatan tercurah kepada kami dan hamba-hamba Allah yang saleh. Aku bersaksi tiada Tuhan selain Allah dan aku bersaksi Muhammad utusan Allah.",
  },
  {
    id: "salawat",
    judul: "Tasyahud Akhir",
    arab: "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ ۝ السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ ۝ السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللّٰهِ الصَّالِحِيْنَ ۝ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ ۝ اللّٰهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِ سَيِّدِنَا مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى سَيِّدِنَا إِبْرَاهِيْمَ وَعَلَى آلِ سَيِّدِنَا إِبْرَاهِيْمَ، وَبَارِكْ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِ سَيِّدِنَا مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى سَيِّدِنَا إِبْرَاهِيْمَ وَعَلَى آلِ سَيِّدِنَا إِبْرَاهِيْمَ، فِي الْعَالَمِيْنَ إِنَّكَ حَمِيْدٌ مَجِيْدٌ",
    latin: "At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh. As-salāmu ‘alaika ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh. As-salāmu ‘alainā wa ‘alā ‘ibādillāhiṣ-ṣāliḥīn. Asyhadu allā ilāha illallāh, wa asyhadu anna Muḥammadar rasūlullāh. Allāhumma ṣalli ‘alā sayyidinā Muḥammad, wa ‘alā āli sayyidinā Muḥammad, kamā ṣallaita ‘alā sayyidinā Ibrāhīm, wa ‘alā āli sayyidinā Ibrāhīm. Wa bārik ‘alā sayyidinā Muḥammad, wa ‘alā āli sayyidinā Muḥammad, kamā bārakta ‘alā sayyidinā Ibrāhīm, wa ‘alā āli sayyidinā Ibrāhīm, fil-‘ālamīna innaka ḥamīdum majīd.",
    arti: "Segala penghormatan, keberkahan, salawat, dan kebaikan hanya bagi Allah. Semoga keselamatan, rahmat, serta berkah Allah tercurah atasmu wahai Nabi. Semoga keselamatan juga tercurah bagi kami dan seluruh hamba Allah yang saleh. Aku bersaksi tidak ada Tuhan selain Allah dan aku bersaksi bahwa Nabi Muhammad adalah utusan Allah. Ya Allah, curahkanlah rahmat kepada junjungan kami Nabi Muhammad beserta keluarganya, sebagaimana Engkau telah mencurahkan rahmat kepada junjungan kami Nabi Ibrahim beserta keluarganya. Dan limpahkanlah keberkahan kepada junjungan kami Nabi Muhammad beserta keluarganya, sebagaimana Engkau telah melimpahkan keberkahan kepada junjungan kami Nabi Ibrahim beserta keluarganya. Di seluruh alam semesta, sesungguhnya Engkau Maha Terpuji lagi Maha Mulia.",
  },
  {
    id: "salam",
    judul: "Salam",
    arab: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ",
    latin: "As-salāmu ‘alaikum wa raḥmatullāh",
    arti: "Semoga keselamatan dan rahmat Allah tercurah kepadamu.",
  },
  {
    id: "qunut",
    judul: "Doa Qunut",
    arab: "اَللّٰهُمَّ اهْدِنِيْ فِيْمَنْ هَدَيْتَ، وَعَافِنِيْ فِيْمَنْ عَافَيْتَ، وَتَوَلَّنِيْ فِيْمَنْ تَوَلَّيْتَ، وَبَارِكْ لِيْ فِيْمَا أَعْطَيْتَ، وَقِنِيْ شَرَّمَا قَضَيْتَ، فَإِنَّكَ تَقْضِيْ وَلَا يُقْضَى عَلَيْكَ وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، وَلَا يَعِزُّ مَنْ عَادَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ، فَلَكَ الْحَمْدُ عَلَى مَا قَضَيْتَ، أَسْتَغْفِرُكَ وَأَتُوْبُ إِلَيْكَ، وَصَلَّى اللّٰهُ عَلَى سَيِّدِنَا مُحَمَّدٍ النَّبِيِّ الْأُمِّيِّ وَعَلَى آلِهِ وَصَحْبِهِ وَبَارَكَ وَسَلَّمَ",
    latin: "Allāhummahdinī fīman hadait, wa ‘āfinī fīman ‘āfait, wa tawallanī fīman tawallait, wa bārik lī fīmā a‘ṭait, wa qinī syarra mā qaḍait, fa innaka taqḍī wa lā yuqḍā ‘alaik, wa innahū lā yażillu man wālait, wa lā ya‘izzu man ‘ādait, tabārakta rabbanā wa ta‘ālait, fa lakal-ḥamdu ‘alā mā qaḍait, astagfiruka wa atūbu ilaik, wa ṣallallāhu ‘alā sayyidinā Muḥammadin-nabiyyil-ummiyyi wa ‘alā ālihī wa ṣaḥbihī wa bāraka wa sallam.",
    arti: "Ya Allah, berilah aku petunjuk sebagaimana orang-orang yang telah Engkau beri petunjuk, berilah aku kesehatan sebagaimana orang-orang yang telah Engkau beri kesehatan, pimpinlah dan peliharalah aku sebagaimana orang-orang yang telah Engkau lindungi, berkahilah aku pada segala nikmat yang telah Engkau berikan, dan lindungilah aku dari keburukan ketetapan yang Engkau tentukan. Sesungguhnya Engkaulah yang menetapkan hukum dan tidak ada yang dapat menghukumi-Mu. Tidak akan terhina orang yang Engkau jadikan kekasih-Mu, dan tidak akan mulia orang yang Engkau musuhi. Maha Suci Engkau wahai Tuhan kami dan Maha Tinggi Engkau. Segala puji bagi-Mu atas semua yang telah Engkau tetapkan; aku memohon ampun dan bertobat kepada-Mu. Semoga Allah melimpahkan rahmat, keberkahan, dan keselamatan atas junjungan kami Nabi Muhammad yang ummi, beserta keluarga dan para sahabatnya.",
  },
];

export const bacaanById = (id: string) => BACAAN.find((b) => b.id === id)!;

export type Gerakan = {
  id: string;
  nama: string;
  from: PoseKey;
  pose: PoseKey;
  alt?: PoseKey;
  penjelasan: string;
  kesalahan: string[];
  bacaan: string[];
  pointing?: boolean;
};

export const GERAKAN: Gerakan[] = [
  { id: "berdiri-tegak", nama: "Berdiri Tegak", from: "stand", pose: "stand", penjelasan: "Berdiri tegak menghadap kiblat dengan tenang. Kedua kaki rapat, badan lurus, pandangan ke tempat sujud.", kesalahan: ["Badan miring atau tidak menghadap kiblat", "Mata melihat ke mana-mana, tidak ke tempat sujud"], bacaan: [] },
  { id: "takbir", nama: "Takbiratul Ihram", from: "stand", pose: "takbir", penjelasan: "Berdiri tegak menghadap kiblat. Angkat kedua tangan sejajar telinga atau bahu, telapak tangan menghadap kiblat, sambil mengucap Allāhu akbar.", kesalahan: ["Tangan diangkat terlalu rendah atau terlalu tinggi", "Telapak tangan tidak menghadap kiblat", "Tidak tenang (tumakninah) saat mengangkat tangan"], bacaan: ["takbir"] },
  { id: "sedekap", nama: "Bersedekap", from: "takbir", pose: "sedekap", penjelasan: "Letakkan tangan kanan di atas tangan kiri di depan dada. Pandangan mata ke tempat sujud.", kesalahan: ["Posisi tangan terbalik (kiri di atas kanan)", "Tangan menggantung, tidak disedekapkan"], bacaan: ["iftitah"] },
  { id: "fatihah", nama: "Membaca Al-Fatihah", from: "sedekap", pose: "sedekap", penjelasan: "Tetap bersedekap dengan tenang. Baca Al-Fatihah dengan tartil, lalu lanjutkan dengan surah pendek.", kesalahan: ["Membaca terlalu cepat sehingga huruf tidak jelas", "Lupa membaca Al-Fatihah, padahal termasuk rukun sholat"], bacaan: ["fatihah"] },
  { id: "rukuk", nama: "Rukuk", from: "sedekap", pose: "rukuk", penjelasan: "Bungkukkan badan hingga punggung lurus dan rata. Kedua tangan memegang lutut, kepala sejajar punggung.", kesalahan: ["Punggung melengkung, tidak rata", "Kepala menunduk terlalu dalam atau mendongak", "Tangan tidak memegang lutut"], bacaan: ["rukuk"] },
  { id: "iktidal", nama: "Iktidal", from: "rukuk", pose: "iktidal", penjelasan: "Bangun dari rukuk, berdiri tegak kembali dengan tenang sambil membaca sami'allāhu liman ḥamidah.", kesalahan: ["Langsung turun sujud tanpa berdiri tegak dulu", "Tidak tumakninah, gerakan terburu-buru"], bacaan: ["iktidal"] },
  { id: "sujud1", nama: "Sujud Pertama", from: "iktidal", pose: "sujud", penjelasan: "Turun dan letakkan dahi, hidung, kedua telapak tangan, kedua lutut, dan ujung jari kaki di lantai.", kesalahan: ["Dahi tidak menempel di lantai", "Siku menempel ke lantai seperti bersandar", "Ujung kaki tidak menghadap kiblat"], bacaan: ["sujud"] },
  { id: "duduk", nama: "Duduk di Antara Dua Sujud", from: "sujud", pose: "duduk", penjelasan: "Bangun dari sujud lalu duduk di atas kaki kiri. Kaki kanan ditegakkan, kedua tangan di atas paha.", kesalahan: ["Tidak duduk tenang, langsung sujud lagi", "Tangan tidak diletakkan di atas paha"], bacaan: ["duduk"] },
  { id: "sujud2", nama: "Sujud Kedua", from: "duduk", pose: "sujud", penjelasan: "Sujud lagi seperti sujud pertama dengan tenang (tumakninah).", kesalahan: ["Terburu-buru, tidak tumakninah", "Dahi terangkat sebelum bacaan selesai"], bacaan: ["sujud"] },
  { id: "berdiri", nama: "Berdiri ke Rakaat Berikutnya", from: "sujud", pose: "sedekap", penjelasan: "Bangkit dari sujud untuk berdiri lagi, lalu bersedekap dan membaca Al-Fatihah.", kesalahan: ["Bangkit sambil melompat atau tanpa tenang", "Lupa kembali bersedekap"], bacaan: ["fatihah"] },
  { id: "tasyahud-awal", nama: "Tasyahud Awal", from: "sujud", pose: "duduk", pointing: true, penjelasan: "Dilakukan pada rakaat kedua sholat yang lebih dari dua rakaat. Duduk di atas kaki kiri, jari telunjuk kanan menunjuk saat membaca syahadat.", kesalahan: ["Lupa duduk tasyahud awal, langsung berdiri", "Jari telunjuk digerak-gerakkan terus"], bacaan: ["tasyahud"] },
  { id: "tasyahud-akhir", nama: "Tasyahud Akhir", from: "sujud", pose: "duduk", pointing: true, penjelasan: "Duduk di rakaat terakhir. Jari telunjuk kanan menunjuk saat membaca syahadat, lalu lanjutkan salawat.", kesalahan: ["Lupa membaca salawat kepada Nabi", "Duduk tidak tenang, ingin cepat selesai"], bacaan: ["salawat"] },
  { id: "salam-kanan", nama: "Salam ke Kanan", from: "duduk", pose: "salamR", penjelasan: "Menoleh ke kanan sambil mengucap assalāmu'alaikum wa raḥmatullāh. Ini adalah salam pertama yang termasuk rukun sholat.", kesalahan: ["Kepala tidak menoleh, hanya mata yang melirik", "Suara salam terlalu pelan hingga tidak terdengar"], bacaan: ["salam"] },
  { id: "salam-kiri", nama: "Salam ke Kiri", from: "salamR", pose: "salamL", penjelasan: "Setelah salam ke kanan, menoleh ke kiri sambil mengucap salam yang sama.", kesalahan: ["Urutan terbalik: kiri dulu baru kanan", "Menoleh terlalu cepat, tidak tenang"], bacaan: ["salam"] },
];

// Urutan praktik sholat Subuh 2 rakaat
export const PRAKTIK: { gerakan: string; label: string }[] = [
  { gerakan: "takbir", label: "Rakaat 1 — Takbiratul Ihram" },
  { gerakan: "sedekap", label: "Rakaat 1 — Iftitah & Al-Fatihah" },
  { gerakan: "rukuk", label: "Rakaat 1 — Rukuk" },
  { gerakan: "iktidal", label: "Rakaat 1 — Iktidal" },
  { gerakan: "sujud1", label: "Rakaat 1 — Sujud" },
  { gerakan: "duduk", label: "Rakaat 1 — Duduk di antara dua sujud" },
  { gerakan: "sujud2", label: "Rakaat 1 — Sujud kedua" },
  { gerakan: "berdiri", label: "Rakaat 2 — Berdiri, Al-Fatihah" },
  { gerakan: "rukuk", label: "Rakaat 2 — Rukuk" },
  { gerakan: "iktidal", label: "Rakaat 2 — Iktidal" },
  { gerakan: "sujud1", label: "Rakaat 2 — Sujud" },
  { gerakan: "duduk", label: "Rakaat 2 — Duduk di antara dua sujud" },
  { gerakan: "sujud2", label: "Rakaat 2 — Sujud kedua" },
  { gerakan: "tasyahud-akhir", label: "Rakaat 2 — Tasyahud akhir" },
  { gerakan: "salam-kanan", label: "Salam ke kanan" },
  { gerakan: "salam-kiri", label: "Salam ke kiri" },
];

export const gerakanById = (id: string) => GERAKAN.find((g) => g.id === id)!;

export type Soal = { tanya: string; pilihan: string[]; benar: number };

export const SOAL: Soal[] = [
  { tanya: "Gerakan pertama dalam sholat adalah …", pilihan: ["Rukuk", "Takbiratul ihram", "Sujud", "Salam"], benar: 1 },
  { tanya: "Saat rukuk, kedua tangan memegang …", pilihan: ["Kepala", "Pinggang", "Lutut", "Lantai"], benar: 2 },
  { tanya: "“Subḥāna rabbiyal-a‘lā wa biḥamdih” dibaca ketika …", pilihan: ["Sujud", "Rukuk", "Iktidal", "Berdiri"], benar: 0 },
  { tanya: "Surah yang wajib dibaca setiap rakaat adalah …", pilihan: ["An-Nas", "Al-Ikhlas", "Al-Fatihah", "Al-Falaq"], benar: 2 },
  { tanya: "Setelah rukuk, kita melakukan …", pilihan: ["Sujud", "Salam", "Iktidal", "Tasyahud"], benar: 2 },
  { tanya: "Arti “Allāhu akbar” adalah …", pilihan: ["Allah Maha Besar", "Allah Maha Pengasih", "Segala puji bagi Allah", "Maha Suci Allah"], benar: 0 },
  { tanya: "Gerakan terakhir dalam sholat adalah …", pilihan: ["Sujud", "Salam", "Rukuk", "Iktidal"], benar: 1 },
  { tanya: "Saat salam, kita menoleh ke …", pilihan: ["Atas lalu bawah", "Kanan lalu kiri", "Kiri lalu kanan", "Depan saja"], benar: 1 },
  { tanya: "Sholat Subuh terdiri dari … rakaat.", pilihan: ["2", "3", "4", "1"], benar: 0 },
  { tanya: "Saat sujud, bagian tubuh yang menempel di lantai antara lain …", pilihan: ["Punggung", "Siku", "Dahi dan hidung", "Bahu"], benar: 2 },
];

export const URUTAN_GAME = ["takbir", "sedekap", "rukuk", "iktidal", "sujud1", "duduk", "sujud2"];
