import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Footprints, Box, Trophy, BarChart3, HelpCircle, Rocket, Camera, GraduationCap } from "lucide-react";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SHOLARIA — Sholat Interaktif & Ceria" },
      { name: "description", content: "Media pembelajaran gerakan dan bacaan sholat fardu interaktif dan ceria untuk siswa SD." },
      { property: "og:title", content: "SHOLARIA — Sholat Interaktif & Ceria" },
      { property: "og:description", content: "Belajar gerakan & bacaan sholat dengan karakter 3D, audio, dan kuis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const menu = [
  { to: "/materi", label: "Materi Sholat", sub: "6 materi interaktif", icon: GraduationCap, tint: "bg-sky-100 text-sky-700" },
  { to: "/gerakan", label: "Belajar Gerakan Sholat", sub: "Karakter 3D 360°", icon: Footprints, tint: "bg-emerald-100 text-emerald-700" },
  { to: "/bacaan", label: "Belajar Bacaan Sholat", sub: "Arab, latin & suara", icon: BookOpen, tint: "bg-amber-100 text-amber-800" },
  { to: "/praktik", label: "Praktik Sholat 3D", sub: "Simulasi 2 rakaat", icon: Box, tint: "bg-teal-100 text-teal-700" },
  { to: "/kamera", label: "Kamera Pintar Praktik Sholat", sub: "Cek gerakan via kamera", icon: Camera, tint: "bg-orange-100 text-orange-700" },
  { to: "/petualangan", label: "Negeri Petualangan Sahabat Sholat", sub: "5 dunia seru 3D", icon: Rocket, tint: "bg-indigo-100 text-indigo-700" },
  { to: "/kuis", label: "Arena Cerdas Sahabat Sholat", sub: "Kuis kelas & tanya jawab", icon: Trophy, tint: "bg-yellow-100 text-yellow-800" },
  { to: "/progres", label: "Progres Belajarku", sub: "Lencana & rekap nilai", icon: BarChart3, tint: "bg-rose-100 text-rose-700" },
  { to: "/panduan", label: "Panduan Penggunaan", sub: "Cara pakai di HP & laptop", icon: HelpCircle, tint: "bg-slate-100 text-slate-700" },
] as const;

function Index() {
  return (
    <main className="mx-auto max-w-5xl px-3.5 py-4 pb-10 sm:px-4 sm:py-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-600 via-primary to-teal-700 text-white btn-chunky sm:h-14 sm:w-14">
            <svg
              viewBox="0 0 48 48"
              className="h-8 w-8 sm:h-9 sm:w-9"
              fill="none"
              aria-hidden="true"
            >
              {/* Crescent moon & star */}
              <path
                d="M27.8 7.5a5.6 5.6 0 1 0 4.9 8.3 4.4 4.4 0 1 1-4.9-8.3Z"
                fill="#FDE68A"
              />
              <circle cx="32.2" cy="9.6" r="1.3" fill="#FEF3C7" />
              {/* Mosque dome & mihrab arch */}
              <path
                d="M12 31.5V24c0-5.4 5.2-9.2 12-12.6C30.8 14.8 36 18.6 36 24v7.5"
                stroke="#FFFFFF"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M19.5 31.5v-5.2c0-2.6 2-4.6 4.5-4.6s4.5 2 4.5 4.6v5.2"
                fill="#FDE68A"
                fillOpacity="0.28"
                stroke="#FDE68A"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Cheerful open-book / prayer mat base */}
              <path
                d="M9.5 34.5c4.8-1.4 9.6-1.4 14.5.8 4.9-2.2 9.7-2.2 14.5-.8v3.2c-4.8-1.2-9.6-1-14.5 1-4.9-2-9.7-2.2-14.5-1v-3.2Z"
                fill="#FFFFFF"
                stroke="#FDE68A"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold leading-none tracking-tight text-primary sm:text-4xl">SHOLARIA</h1>
            <p className="mt-0.5 text-xs font-semibold text-muted-foreground sm:text-sm">
              Sholat Interaktif &amp; Ceria
            </p>
          </div>
        </div>
        <Link
          to="/panduan"
          aria-label="Panduan Penggunaan"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-border bg-card px-3 text-xs font-bold text-primary shadow-soft transition hover:bg-secondary sm:px-4 sm:text-sm"
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          <span className="whitespace-nowrap">Panduan</span>
        </Link>
      </header>

      <section className="mt-4 overflow-hidden rounded-3xl border-4 border-gold/60 bg-card shadow-soft sm:mt-5">
        <div className="flex items-center gap-3 border-b border-gold/30 bg-gradient-to-r from-emerald-50/90 via-amber-50/70 to-emerald-50/90 px-4 py-3 sm:gap-4 sm:px-6 sm:py-3.5">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-gold/40 bg-white p-1 shadow-sm sm:h-14 sm:w-14">
            <img
              src="/assets/aistudio/LOGO_SDN_DAPET_8171477c.png"
              alt="Logo UPT SD Negeri 124 Gresik"
              width={56}
              height={56}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold leading-tight tracking-wide text-primary sm:text-lg">
              UPT SD NEGERI 124 GRESIK
            </p>
            <p className="mt-0.5 truncate text-xs font-bold text-gold-foreground/85 sm:text-sm">
              by. Vicky Anjar Rizky, S.Pd., Gr
            </p>
          </div>
        </div>
        <div className="relative">
          <img
            src={hero}
            alt="Masjid dan anak muslim"
            width={1280}
            height={896}
            className="aspect-[16/10] w-full object-cover sm:aspect-[16/9]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/25 to-transparent sm:hidden" />
        </div>
        <div className="flex flex-col items-stretch gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="text-base font-semibold leading-snug text-foreground sm:text-lg">
            Media Pembelajaran Gerakan dan Bacaan Sholat Fardu
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Link
              to="/gerakan"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-gold px-5 text-base font-bold text-gold-foreground btn-chunky sm:min-h-14 sm:px-6 sm:text-lg"
            >
              <Rocket className="h-5 w-5 shrink-0" />
              <span className="whitespace-nowrap">Mulai Belajar</span>
            </Link>
          </div>
        </div>
      </section>

      <nav aria-label="Menu utama belajar sholat" className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-3 sm:gap-3.5">
        {menu.map(({ to, label, sub, icon: Icon, tint }, i) => (
          <Link
            key={to}
            to={to}
            style={{ animationDelay: `${i * 40}ms` }}
            className={`animate-pop flex min-h-[118px] flex-col items-center justify-between gap-2 rounded-3xl border border-border bg-card p-3.5 text-center text-foreground shadow-soft transition active:scale-[0.98] hover:-translate-y-1 hover:bg-secondary/60 sm:min-h-[136px] sm:p-4 ${
              i === menu.length - 1 ? "col-span-2 sm:col-span-1" : ""
            }`}
          >
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl sm:h-12 sm:w-12 ${tint}`}>
              <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
            </span>
            <div className="space-y-0.5">
              <span className="block font-display text-[15px] font-semibold leading-tight sm:text-lg">
                {label}
              </span>
              <span className="block text-[11px] font-semibold text-muted-foreground sm:text-xs">
                {sub}
              </span>
            </div>
          </Link>
        ))}
      </nav>
    </main>
  );
}
