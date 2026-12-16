import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { BacaanCard } from "@/components/BacaanCard";
import { BACAAN } from "@/lib/salat-data";

export const Route = createFileRoute("/bacaan")({
  head: () => ({
    meta: [
      { title: "Belajar Bacaan Sholat — SHOLAT 3D" },
      { name: "description", content: "Bacaan sholat lengkap dengan tulisan Arab, latin, arti, dan audio." },
      { property: "og:title", content: "Belajar Bacaan Sholat" },
      { property: "og:description", content: "Tulisan Arab, latin, arti, dan audio bacaan sholat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell title="Belajar Bacaan Sholat">
      <p className="mb-4 text-muted-foreground">Tekan “Dengarkan” lalu ikuti bacaannya pelan-pelan ya!</p>
      <div className="grid gap-4 md:grid-cols-2">
        {BACAAN.map((b) => <BacaanCard key={b.id} b={b} />)}
      </div>
    </AppShell>
  ),
});
