import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { CameraPractice } from "@/components/CameraPractice";

export const Route = createFileRoute("/kamera")({
  head: () => ({ meta: [
    { title: "Kamera Pintar Praktik Sholat — SHOLAT 3D" },
    { name: "description", content: "Praktik gerakan sholat dengan kamera langsung dan deteksi titik tubuh lokal tanpa merekam video." },
    { property: "og:title", content: "Kamera Pintar Praktik Sholat — SHOLAT 3D" },
    { property: "og:description", content: "Latihan gerakan sholat melalui kamera HP atau laptop dengan privasi terjaga." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AppShell title="Kamera Pintar"><CameraPractice /></AppShell>,
});