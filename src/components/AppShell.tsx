import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Camera, Footprints, HelpCircle, Home, Trophy, Volume2, VolumeX } from "lucide-react";
import type { ReactNode } from "react";
import { updateProgress, useProgress, stopSpeak } from "@/lib/progress";

const MOBILE_TABS = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/materi", label: "Materi", icon: BookOpen },
  { to: "/gerakan", label: "Gerakan", icon: Footprints },
  { to: "/kamera", label: "Kamera", icon: Camera },
  { to: "/kuis", label: "Kuis", icon: Trophy },
] as const;

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { p } = useProgress();
  const iconBtn =
    "grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-card text-primary shadow-soft border border-border hover:bg-secondary transition";
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-3 py-2">
          <button
            type="button"
            aria-label="Kembali"
            className={iconBtn}
            onClick={() => {
              stopSpeak();
              router.history.back();
            }}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Link to="/" aria-label="Beranda" className={`${iconBtn} hidden sm:grid`}>
            <Home className="h-5 w-5" />
          </Link>
          <h1 className="min-w-0 flex-1 truncate px-1 text-lg font-semibold sm:px-2 sm:text-2xl">{title}</h1>
          <button
            type="button"
            aria-label={p.suara ? "Matikan suara" : "Nyalakan suara"}
            className={iconBtn}
            onClick={() => {
              stopSpeak();
              updateProgress((x) => ({ ...x, suara: !x.suara }));
            }}
          >
            {p.suara ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
          <Link to="/panduan" aria-label="Bantuan" className={iconBtn}>
            <HelpCircle className="h-5 w-5" />
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-3 pt-4 pb-24 animate-pop sm:px-4 sm:py-6 md:pb-8">{children}</main>

      <nav
        aria-label="Navigasi cepat seluler"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur pb-safe md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1 px-2 py-1.5">
          {MOBILE_TABS.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                onClick={() => stopSpeak()}
                className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-bold transition ${
                  active
                    ? "bg-secondary text-primary shadow-sm"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap leading-none">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function BigButton({ children, onClick, variant = "primary", disabled, ...rest }: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "soft" | "gold"; disabled?: boolean; "aria-label"?: string;
}) {
  const v = {
    primary: "bg-primary text-primary-foreground btn-chunky",
    soft: "bg-secondary text-secondary-foreground border border-border",
    gold: "bg-gold text-gold-foreground btn-chunky",
  }[variant];
  return (
    <button
      {...rest}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition disabled:opacity-40 sm:px-5 sm:py-3 sm:text-base ${v}`}
    >
      {children}
    </button>
  );
}
