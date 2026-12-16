import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/panduan")({
  head: () => ({
    meta: [
      { title: "Panduan Penggunaan — SHOLAT 3D" },
      { name: "description", content: "Cara menggunakan aplikasi SHOLAT 3D untuk siswa, guru, dan orang tua." },
      { property: "og:title", content: "Panduan Penggunaan SHOLAT 3D" },
      { property: "og:description", content: "Langkah mudah memakai aplikasi belajar sholat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell title="Panduan Penggunaan">
      <div className="grid gap-4 md:grid-cols-2">
        {[
          ["1. Belajar Gerakan", "Pilih gerakan, tekan Putar untuk melihat karakter 3D bergerak. Geser layar untuk memutar karakter, atau pilih sudut Depan/Samping/Atas."],
          ["2. Belajar Bacaan", "Baca tulisan Arab, latin, dan artinya. Tekan Dengarkan untuk mendengar bacaan."],
          ["3. Praktik Sholat 3D", "Tekan Mulai Sholat dan ikuti karakter melakukan sholat Subuh dua rakaat dari awal sampai salam."],
          ["4. Kamera Pintar AI", "Buka di Chrome (Android) atau Safari (iPhone). Jika membuka link dari WhatsApp, pilih 'Buka di Chrome/Safari' lalu izinkan akses kamera."],
          ["5. Kuis & Petualangan", "Mainkan Arena Cerdas untuk kuis kelas bergantian atau jelajahi 5 dunia 3D di Negeri Petualangan Sahabat Sholat."],
          ["Navigasi Cepat", "Gunakan tombol ← kembali dan 🔊 suara di atas, atau bilah menu di bawah layar HP untuk berpindah halaman cepat."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-3xl border border-border bg-card p-5 shadow-soft">
            <h2 className="text-xl font-semibold text-primary">{t}</h2>
            <p className="mt-1 text-base leading-relaxed sm:text-lg">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-3xl bg-accent p-5 text-accent-foreground">
        <h2 className="text-xl font-semibold">Untuk guru & orang tua</h2>
        <p className="mt-1">Dampingi anak saat belajar. Audio memakai suara bawaan perangkat; pelafalan terbaik tetap dicontohkan langsung oleh guru. Rincian gerakan dan bacaan dapat berbeda sesuai tuntunan fikih yang dipelajari — sesuaikan dengan materi PAI sekolah.</p>
      </div>
    </AppShell>
  ),
});
