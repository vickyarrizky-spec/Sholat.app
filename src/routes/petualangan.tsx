import { createFileRoute } from "@tanstack/react-router";
import { RealmGame } from "@/game/RealmGame";
export const Route = createFileRoute("/petualangan")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Negeri Petualangan Sahabat Sholat — SHOLAT 3D" },
    { name: "description", content: "Jelajahi 5 wilayah 3D Negeri Petualangan Sahabat Sholat, jawab 50+ tantangan seru, kumpulkan koin bintang, dan raih sertifikat." },
    { property: "og:title", content: "Negeri Petualangan Sahabat Sholat — SHOLAT 3D" },
    { property: "og:description", content: "Permainan petualangan edukasi sholat 3D kelas II SD dengan 5 wilayah seru dan sistem soal interaktif." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: RealmGame,
});