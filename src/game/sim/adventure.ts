export type Avatar = "L" | "P";
export type Question = { id: string; prompt: string; options: string[]; answer: number; explanation: string };
export type Location = { name: string; title: string; reward: string; missions: Question[] };
export const LOCATIONS: Location[] = [
  { name: "Taman Ilmu", title: "Penjelajah Taman Ilmu", reward: "Bunga Ilmu", missions: [
    { id: "arti", prompt: "Salat adalah ibadah kepada …", options: ["Allah", "Manusia", "Pohon"], answer: 0, explanation: "Salat adalah ibadah kepada Allah, dengan bacaan dan gerakan tertentu, dimulai dengan takbir dan diakhiri salam." },
    { id: "fardu", prompt: "Ada berapa salat fardu dalam sehari?", options: ["Tiga", "Lima", "Tujuh"], answer: 1, explanation: "Lima salat fardu adalah Subuh, Zuhur, Asar, Magrib, dan Isya." },
    { id: "subuh", prompt: "Salat Subuh terdiri dari … rakaat.", options: ["Empat", "Tiga", "Dua"], answer: 2, explanation: "Subuh terdiri dari 2 rakaat. Kita melaksanakannya pada waktu Subuh." },
  ] },
  { name: "Desa Muslim", title: "Sahabat Masjid", reward: "Lentera Kebaikan", missions: [
    { id: "rakaat", prompt: "Zuhur, Asar, dan Isya masing-masing berapa rakaat?", options: ["Dua", "Empat", "Tiga"], answer: 1, explanation: "Zuhur, Asar, dan Isya masing-masing 4 rakaat. Magrib 3 rakaat dan Subuh 2 rakaat." },
    { id: "wajib", prompt: "Siapa yang sudah wajib melaksanakan salat fardu?", options: ["Setiap bayi", "Hanya orang dewasa yang kaya", "Muslim yang balig dan berakal"], answer: 2, explanation: "Salat wajib bagi Muslim yang balig dan berakal. Anak-anak belajar dan membiasakan salat sejak kecil." },
    { id: "suci", prompt: "Sebelum salat, kita bersuci dari hadas kecil dengan …", options: ["Berwudu", "Bermain", "Tidur"], answer: 0, explanation: "Berwudu membersihkan hadas kecil. Badan, pakaian, dan tempat salat juga harus suci dari najis." },
    { id: "sah", prompt: "Mana yang termasuk syarat sah salat?", options: ["Memakai baju baru", "Menutup aurat dan menghadap kiblat", "Memakai sepatu mahal"], answer: 1, explanation: "Syarat sah salat antara lain masuk waktu, suci dari hadas dan najis, menutup aurat, serta menghadap kiblat." },
  ] },
  { name: "Masjid Cahaya", title: "Penjaga Gerakan Salat", reward: "Bintang Gerakan", missions: [
    { id: "rukun", prompt: "Manakah yang termasuk rukun salat?", options: ["Membaca Al-Fatihah", "Memakai peci", "Memakai sajadah baru"], answer: 0, explanation: "Membaca Al-Fatihah adalah rukun salat. Rukun harus dilakukan agar salat sah." },
    { id: "rukuk", prompt: "Saat rukuk, kedua tangan berada di …", options: ["Kepala", "Lutut", "Belakang badan"], answer: 1, explanation: "Saat rukuk, tangan memegang lutut. Punggung rata dan kepala sejajar punggung." },
    { id: "iktidal", prompt: "Setelah rukuk, kita melakukan …", options: ["Salam", "Tasyahud", "Iktidal"], answer: 2, explanation: "Iktidal adalah berdiri tegak kembali setelah rukuk. Lakukan dengan tenang sebelum sujud." },
    { id: "sujud", prompt: "Saat sujud, bagian tubuh mana yang menyentuh lantai?", options: ["Dahi", "Punggung", "Perut"], answer: 0, explanation: "Sujud bertumpu pada dahi, kedua telapak tangan, kedua lutut, dan ujung jari kedua kaki. Hidung ikut menyentuh lantai." },
  ] },
  { name: "Hutan Pengetahuan", title: "Ahli Bacaan Salat", reward: "Permata Bacaan", missions: [
    { id: "takbir", prompt: "Apa bacaan takbir?", options: ["Alhamdulillah", "Allāhu akbar", "Assalāmu ‘alaikum"], answer: 1, explanation: "Allāhu akbar berarti Allah Maha Besar. Takbiratul ihram menandai dimulainya salat." },
    { id: "bacaan-sujud", prompt: "Subḥāna rabbiyal-a‘lā dibaca saat …", options: ["Salam", "Berdiri", "Sujud"], answer: 2, explanation: "Bacaan sujud: Subḥāna rabbiyal-a‘lā wa biḥamdih, artinya Maha Suci Tuhanku Yang Maha Tinggi dan dengan memuji-Nya." },
    { id: "sunnah", prompt: "Manakah amalan sunnah dalam salat?", options: ["Membaca doa iftitah", "Meninggalkan sujud", "Tidak membaca Al-Fatihah"], answer: 0, explanation: "Membaca doa iftitah adalah sunnah. Sunnah menyempurnakan salat, tetapi tidak sama dengan rukun." },
  ] },
  { name: "Istana Sahabat Salat", title: "Pahlawan Sahabat Salat", reward: "Mahkota Sahabat", missions: [
    { id: "batal", prompt: "Apa yang membatalkan salat?", options: ["Membaca Al-Fatihah", "Kentut", "Rukuk dengan tenang"], answer: 1, explanation: "Kentut membatalkan wudu dan salat. Bersuci kembali sebelum mengulangi salat." },
    { id: "tertib", prompt: "Urutan setelah sujud pertama adalah …", options: ["Langsung salam", "Berlari", "Duduk di antara dua sujud"], answer: 2, explanation: "Setelah sujud pertama, duduklah dengan tenang di antara dua sujud, lalu lakukan sujud kedua." },
    { id: "salam", prompt: "Salat diakhiri dengan …", options: ["Salam", "Takbir pertama", "Berwudu"], answer: 0, explanation: "Salam pertama termasuk rukun salat. Menoleh ke kanan, lalu salam ke kiri merupakan sunnah." },
    { id: "tenang", prompt: "Bagaimana kita melakukan gerakan salat?", options: ["Terburu-buru", "Tenang dan tertib", "Sambil bermain"], answer: 1, explanation: "Lakukan gerakan salat dengan tertib dan tumakninah, yaitu diam sejenak dengan tenang pada gerakan yang memerlukannya." },
  ] },
];
export type AdventureSave = { avatar: Avatar; completed: string[] };
export const EMPTY_ADVENTURE: AdventureSave = { avatar: "L", completed: [] };
export const TOTAL_MISSIONS = LOCATIONS.reduce((n, l) => n + l.missions.length, 0);
export const MISSION_POINTS = 20;
export function cleanSave(value: unknown): AdventureSave {
  if (!value || typeof value !== "object") return { ...EMPTY_ADVENTURE, completed: [] };
  const v = value as Partial<AdventureSave>;
  const valid = new Set(LOCATIONS.flatMap(l => l.missions.map(q => q.id)));
  return { avatar: v.avatar === "P" ? "P" : "L", completed: Array.isArray(v.completed) ? [...new Set(v.completed.filter(id => typeof id === "string" && valid.has(id)))] : [] };
}
export function locationComplete(save: AdventureSave, index: number): boolean {
  const location = LOCATIONS[index];
  return !!location && location.missions.every(q => save.completed.includes(q.id));
}
export function locationUnlocked(save: AdventureSave, index: number): boolean {
  return index >= 0 && index < LOCATIONS.length && LOCATIONS.slice(0, index).every((_, i) => locationComplete(save, i));
}
export function submitAnswer(save: AdventureSave, location: number, mission: number, answer: number): { save: AdventureSave; correct: boolean; awarded: number } {
  const q = LOCATIONS[location]?.missions[mission];
  if (!q || !locationUnlocked(save, location) || q.answer !== answer) return { save, correct: false, awarded: 0 };
  if (save.completed.includes(q.id)) return { save, correct: true, awarded: 0 };
  return { save: { ...save, completed: [...save.completed, q.id] }, correct: true, awarded: MISSION_POINTS };
}
export const score = (save: AdventureSave) => cleanSave(save).completed.length * MISSION_POINTS;
export const completedLocations = (save: AdventureSave) => LOCATIONS.filter((_, i) => locationComplete(save, i)).length;
export const highestLocation = (save: AdventureSave) => Math.min(completedLocations(save), LOCATIONS.length - 1);
export type Input = { forward: number; right: number; run: boolean };
export type Player = { x: number; z: number; yaw: number; moving: boolean; running: boolean };
export const WALK_SPEED = 3.2;
export const RUN_SPEED = 5.5;
export const WORLD_LIMIT = 12;
export const MISSION_POSITIONS = [{ x: -4, z: 1 }, { x: 0, z: -3 }, { x: 4, z: 1 }, { x: 0, z: 5 }];
export function keyboardInput(keys: Set<string>): Input {
  return { forward: Number(keys.has("KeyW") || keys.has("ArrowUp")) - Number(keys.has("KeyS") || keys.has("ArrowDown")), right: Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft")), run: keys.has("ShiftLeft") || keys.has("ShiftRight") };
}
export function stepPlayer(player: Player, input: Input, dt: number, cameraForward: { x: number; z: number }): void {
  const d = Math.max(0, Math.min(dt, .05));
  const length = Math.hypot(cameraForward.x, cameraForward.z) || 1;
  const fx = cameraForward.x / length, fz = cameraForward.z / length;
  let x = fx * input.forward - fz * input.right;
  let z = fz * input.forward + fx * input.right;
  const magnitude = Math.hypot(x, z);
  if (magnitude > 1) { x /= magnitude; z /= magnitude; }
  player.moving = magnitude > .1; player.running = player.moving && input.run;
  if (!player.moving) return;
  const speed = input.run ? RUN_SPEED : WALK_SPEED;
  player.x = Math.max(-WORLD_LIMIT, Math.min(WORLD_LIMIT, player.x + x * speed * d));
  player.z = Math.max(-WORLD_LIMIT, Math.min(WORLD_LIMIT, player.z + z * speed * d));
  player.yaw = Math.atan2(x, z);
}
export function nearbyMission(player: Player, count: number): number | null {
  let best: number | null = null, distance = 2.3;
  MISSION_POSITIONS.slice(0, count).forEach((p, i) => { const d = Math.hypot(player.x - p.x, player.z - p.z); if (d < distance) { best = i; distance = d; } });
  return best;
}