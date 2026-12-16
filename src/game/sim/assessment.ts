// Pure assessment rules for the seven realms: bank, drawing, scoring and rewards.
export type ChallengeType = "mc" | "tf" | "match" | "order" | "bacaan" | "fill" | "clue" | "situation";
export type Challenge = { id: string; realm: number; type: ChallengeType; prompt: string; explanation: string; options?: string[]; answer?: number; items?: string[]; clue?: string };
export const PASS_RATE = 0.8;
export const TYPE_LABEL: Record<ChallengeType, string> = { mc: "Pilihan ganda", tf: "Benar atau salah", match: "Cocokkan gambar", order: "Susun urutan", bacaan: "Pilih bacaan", fill: "Lengkapi kalimat", clue: "Cari petunjuk", situation: "Situasi" };
const TF = ["Benar", "Salah"];
const q = (realm: number, n: number, type: ChallengeType, prompt: string, explanation: string, rest: Partial<Challenge>): Challenge => ({ id: `r${realm}-${n}`, realm, type, prompt, explanation, ...rest });
export const BANK: Challenge[] = [
  q(0, 1, "mc", "Salat adalah ibadah yang dimulai dengan …", "Salat dimulai dengan takbiratul ihram dan diakhiri dengan salam.", { options: ["Takbiratul ihram", "Salam", "Doa makan"], answer: 0 }),
  q(0, 2, "tf", "Sebelum salat, kita berwudu agar suci dari hadas kecil.", "Benar. Wudu menyucikan kita dari hadas kecil sebelum salat.", { options: TF, answer: 0 }),
  q(0, 3, "match", "Pilih gambar yang dipakai untuk berwudu.", "Kita berwudu menggunakan air yang suci dan menyucikan.", { options: ["💧 Air bersih", "🍦 Es krim", "🧃 Jus"], answer: 0 }),
  q(0, 4, "fill", "Salat diakhiri dengan mengucapkan …", "Salat diakhiri dengan salam ke kanan dan ke kiri.", { options: ["salam", "takbir", "amin"], answer: 0 }),
  q(0, 5, "situation", "Bajumu terkena kotoran sebelum salat. Apa yang sebaiknya kamu lakukan?", "Pakaian salat harus bersih, jadi kita mengganti atau membersihkannya dulu.", { options: ["Mengganti dengan baju bersih", "Langsung salat saja", "Tidak salat"], answer: 0 }),
  q(0, 6, "clue", "Temukan petunjuk tersembunyi, lalu jawab: tempat salat sebaiknya …", "Tempat salat harus bersih dari najis, misalnya dengan sajadah yang bersih.", { clue: "Sajadah yang kotor diganti dengan yang bersih.", options: ["Bersih", "Becek", "Kotor"], answer: 0 }),
  q(1, 1, "mc", "Manakah yang termasuk syarat wajib salat?", "Syarat wajib salat: beragama Islam, balig, berakal, dan suci dari haid/nifas.", { options: ["Beragama Islam", "Memakai baju baru", "Punya sajadah mahal"], answer: 0 }),
  q(1, 2, "tf", "Menghadap kiblat termasuk syarat sah salat.", "Benar. Menghadap kiblat adalah syarat sah salat.", { options: TF, answer: 0 }),
  q(1, 3, "mc", "Manakah yang termasuk syarat sah salat?", "Syarat sah salat antara lain suci dari hadas dan najis, menutup aurat, menghadap kiblat, dan masuk waktu.", { options: ["Menutup aurat", "Salat sambil makan", "Salat sebelum waktunya"], answer: 0 }),
  q(1, 4, "fill", "Salat Zuhur dikerjakan setelah masuk …", "Salat sah jika dikerjakan setelah masuk waktunya.", { options: ["waktunya", "sekolah", "malam"], answer: 0 }),
  q(1, 5, "situation", "Adzan Asar belum terdengar dan waktunya belum masuk. Bolehkah salat Asar sekarang?", "Belum boleh. Salat dikerjakan setelah masuk waktunya.", { options: ["Belum boleh, tunggu waktunya", "Boleh kapan saja"], answer: 0 }),
  q(1, 6, "tf", "Orang yang tidur tetap wajib salat saat itu juga walaupun belum bangun.", "Salah. Orang tidur belum dibebani, ia salat setelah bangun.", { options: TF, answer: 1 }),
  q(2, 1, "order", "Susun urutan gerakan salat ini.", "Urutannya: takbiratul ihram, rukuk, iktidal, lalu sujud.", { items: ["Takbiratul ihram", "Rukuk", "Iktidal", "Sujud"] }),
  q(2, 2, "mc", "Gerakan setelah rukuk adalah …", "Setelah rukuk, kita berdiri tegak untuk iktidal.", { options: ["Iktidal", "Salam", "Takbiratul ihram"], answer: 0 }),
  q(2, 3, "match", "Pilih gambar gerakan sujud.", "Saat sujud, dahi, hidung, kedua telapak tangan, lutut dan ujung kaki menyentuh lantai.", { options: ["🙇 Dahi menyentuh lantai", "🧍 Berdiri tegak", "🙋 Mengangkat tangan"], answer: 0 }),
  q(2, 4, "tf", "Gerakan salat dilakukan dengan tenang, tidak terburu-buru.", "Benar. Gerakan dilakukan dengan tumakninah (tenang).", { options: TF, answer: 0 }),
  q(2, 5, "order", "Susun urutan akhir salat.", "Setelah sujud terakhir: duduk tahiyat akhir lalu salam.", { items: ["Sujud", "Duduk tahiyat akhir", "Salam"] }),
  q(2, 6, "fill", "Di antara dua sujud, kita melakukan …", "Di antara dua sujud kita duduk sebentar dengan tenang.", { options: ["duduk", "rukuk", "berlari"], answer: 0 }),
  q(3, 1, "bacaan", "Bacaan saat takbiratul ihram adalah …", "Saat takbiratul ihram kita membaca Allāhu akbar.", { options: ["Allāhu akbar", "Āmīn", "Assalāmu‘alaikum"], answer: 0 }),
  q(3, 2, "bacaan", "Bacaan saat rukuk adalah …", "Saat rukuk kita membaca Subḥāna rabbiyal-‘aẓīm.", { options: ["Subḥāna rabbiyal-‘aẓīm", "Subḥāna rabbiyal-a‘lā", "Rabbanā lakal-ḥamd"], answer: 0 }),
  q(3, 3, "bacaan", "Bacaan saat sujud adalah …", "Saat sujud kita membaca Subḥāna rabbiyal-a‘lā.", { options: ["Subḥāna rabbiyal-a‘lā", "Allāhu akbar", "Sami‘allāhu liman ḥamidah"], answer: 0 }),
  q(3, 4, "tf", "Surah Al-Fatihah dibaca pada setiap rakaat.", "Benar. Al-Fatihah dibaca di setiap rakaat.", { options: TF, answer: 0 }),
  q(3, 5, "fill", "Saat bangun dari rukuk kita membaca Sami‘allāhu liman …", "Bacaannya Sami‘allāhu liman ḥamidah.", { options: ["ḥamidah", "akbar", "‘aẓīm"], answer: 0 }),
  q(3, 6, "clue", "Temukan petunjuk, lalu pilih bacaan penutup salat.", "Salat ditutup dengan Assalāmu‘alaikum wa raḥmatullāh.", { clue: "Menoleh ke kanan dan ke kiri.", options: ["Assalāmu‘alaikum wa raḥmatullāh", "Bismillāh", "Āmīn"], answer: 0 }),
  q(4, 1, "mc", "Manakah yang termasuk rukun salat?", "Membaca Al-Fatihah adalah rukun salat; jika ditinggalkan salat tidak sah.", { options: ["Membaca Al-Fatihah", "Membaca doa iftitah", "Memakai peci"], answer: 0 }),
  q(4, 2, "tf", "Doa iftitah termasuk sunnah salat.", "Benar. Doa iftitah adalah sunnah, dianjurkan tetapi bukan rukun.", { options: TF, answer: 0 }),
  q(4, 3, "mc", "Rukun salat yang terakhir adalah …", "Rukun terakhir adalah salam, lalu tertib.", { options: ["Salam", "Rukuk", "Iktidal"], answer: 0 }),
  q(4, 4, "situation", "Rani lupa membaca surah pendek setelah Al-Fatihah. Bagaimana salatnya?", "Membaca surah pendek itu sunnah, jadi salatnya tetap sah.", { options: ["Tetap sah, karena itu sunnah", "Tidak sah"], answer: 0 }),
  q(4, 5, "fill", "Mengerjakan rukun salat secara berurutan disebut …", "Berurutan dalam salat disebut tertib.", { options: ["tertib", "iftitah", "makmum"], answer: 0 }),
  q(4, 6, "match", "Pilih gambar sunnah salat: mengangkat kedua tangan saat takbir.", "Mengangkat kedua tangan saat takbir adalah sunnah salat.", { options: ["🙌 Mengangkat kedua tangan", "🏃 Berlari", "🍽️ Makan"], answer: 0 }),
  q(5, 1, "mc", "Manakah yang membatalkan salat?", "Berbicara dengan sengaja membatalkan salat.", { options: ["Berbicara dengan sengaja", "Membaca Al-Fatihah", "Rukuk dengan tenang"], answer: 0 }),
  q(5, 2, "tf", "Makan atau minum saat salat membatalkan salat.", "Benar. Makan dan minum membatalkan salat.", { options: TF, answer: 0 }),
  q(5, 3, "situation", "Saat salat, temanmu bercanda dan kamu tertawa terbahak-bahak. Bagaimana salatmu?", "Tertawa terbahak-bahak membatalkan salat, jadi salat diulang.", { options: ["Batal, harus diulang", "Tetap sah"], answer: 0 }),
  q(5, 4, "fill", "Jika buang angin saat salat, salat menjadi …", "Buang angin membatalkan wudu dan salat, jadi kita berwudu lagi lalu salat.", { options: ["batal", "sempurna", "lebih cepat"], answer: 0 }),
  q(5, 5, "match", "Pilih gambar yang TIDAK membatalkan salat.", "Gerakan tenang sesuai urutan tidak membatalkan salat.", { options: ["🙇 Sujud dengan tenang", "📱 Bermain HP", "🥤 Minum"], answer: 0 }),
  q(5, 6, "clue", "Temukan petunjuk, lalu jawab: membelakangi kiblat saat salat …", "Membelakangi kiblat dengan sengaja membatalkan salat.", { clue: "Kiblat harus tetap di depan kita.", options: ["Membatalkan salat", "Diperbolehkan"], answer: 0 }),
];
export const ORDER_COUNT = 5, FINAL_COUNT = 8;
export function shuffle<T>(list: readonly T[], rand = Math.random): T[] { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j] as T, a[i] as T]; } return a; }
/** Draw a set of challenges: five per realm, eight mixed from every realm for the final palace. */
export function drawChallenges(realm: number, rand = Math.random): Challenge[] {
  if (realm >= 6) return shuffle(BANK, rand).slice(0, FINAL_COUNT);
  return shuffle(BANK.filter(c => c.realm === realm), rand).slice(0, ORDER_COUNT);
}
export function isCorrect(c: Challenge, response: number | string[]): boolean {
  if (c.type === "order") return Array.isArray(response) && c.items !== undefined && response.length === c.items.length && response.every((v, i) => v === c.items?.[i]);
  return response === c.answer;
}
export function passed(correct: number, total: number) { return total > 0 && correct / total >= PASS_RATE; }
export function starsFor(correct: number, total: number) { if (!passed(correct, total)) return 0; const r = correct / total; return r === 1 ? 3 : r >= .9 ? 2 : 1; }
export const BADGES = ["Sahabat Suci", "Penjaga Syarat", "Ahli Gerakan", "Pembaca Indah", "Pilar Rukun", "Penjaga Salat", "Sahabat Salat Sejati"];
export const ACCESSORIES = [
  { id: "syal", name: "Syal hijau", realm: 1 },
  { id: "tas", name: "Tas sajadah", realm: 3 },
  { id: "lencana", name: "Pin bintang emas", realm: 5 },
] as const;
export type AccessoryId = (typeof ACCESSORIES)[number]["id"];
export const XP_PER_CORRECT = 10, XP_PASS_BONUS = 50, COINS_PER_STAR = 5;
export type RealmResult = { best: number; total: number; stars: number };
export type Gains = { xp: number; coins: number; points: number; stars: number; passed: boolean; badge: string | null; accessory: string | null; certificate: boolean };
