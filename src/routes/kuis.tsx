import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { ArenaKuis } from "@/components/ArenaKuis";

export const Route = createFileRoute("/kuis")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Arena Cerdas Sahabat Sholat — Kuis Kelas PAI" },
      {
        name: "description",
        content:
          "Kuis kelas interaktif mode proyektor PAI Kelas II Fase A untuk siswa maju bergantian di depan kelas.",
      },
      { property: "og:title", content: "Arena Cerdas Sahabat Sholat — SHOLAT 3D" },
      {
        property: "og:description",
        content: "Kuis interaktif pembelajaran PAI Kelas II Fase A untuk laptop dan proyektor kelas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: KuisPage,
});

function KuisPage() {
  return (
    <AppShell title="Arena Cerdas Sahabat Sholat">
      <ArenaKuis />
    </AppShell>
  );
}
