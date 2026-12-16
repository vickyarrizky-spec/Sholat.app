import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Footprints,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { AppShell, BigButton } from "@/components/AppShell";
import Figure3D, { type Gender } from "@/components/Figure3D";
import { MATERI_LIST, type MateriAccent, type MateriItem } from "@/lib/materi-data";
import { markItem, speakText, stopSpeak, unmarkMateri, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/materi")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Yuk, Mengenal Sholat! — Materi Pembelajaran Sholat AI" },
      {
        name: "description",
        content: "Buku digital interaktif belajar sholat untuk siswa kelas II SD dengan ilustrasi 3D, narasi audio, dan rangkuman.",
      },
      { property: "og:title", content: "Yuk, Mengenal Sholat! — Materi Pembelajaran" },
      { property: "og:description", content: "Enam materi dasar sholat fardhu untuk kelas II SD dilengkapi karakter 3D interaktif." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MateriPage,
});

const ACCENT_STYLES: Record<
  MateriAccent,
  { card: string; badge: string; header: string; pill: string }
> = {
  sky: {
    card: "border-sky-200 bg-sky-50/70 hover:bg-sky-100/70",
    badge: "bg-sky-600 text-white",
    header: "border-sky-200 bg-gradient-to-br from-sky-100 via-sky-50 to-amber-50",
    pill: "bg-sky-100 text-sky-800",
  },
  mint: {
    card: "border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70",
    badge: "bg-emerald-600 text-white",
    header: "border-emerald-200 bg-gradient-to-br from-emerald-100 via-emerald-50 to-sky-50",
    pill: "bg-emerald-100 text-emerald-800",
  },
  cream: {
    card: "border-amber-200 bg-amber-50/70 hover:bg-amber-100/70",
    badge: "bg-amber-600 text-white",
    header: "border-amber-200 bg-gradient-to-br from-amber-100 via-orange-50 to-emerald-50",
    pill: "bg-amber-100 text-amber-900",
  },
  orange: {
    card: "border-orange-200 bg-orange-50/70 hover:bg-orange-100/70",
    badge: "bg-orange-500 text-white",
    header: "border-orange-200 bg-gradient-to-br from-orange-100 via-amber-50 to-sky-50",
    pill: "bg-orange-100 text-orange-900",
  },
};

function buildNarrationText(m: MateriItem): string {
  const parts: string[] = [
    `Materi ${m.nomor}: ${m.judul}.`,
    m.kalimatPembuka,
    m.pengantar,
    ...m.poinBelajar.map((p) => `${p.judul}. ${p.isi}`),
  ];
  if (m.waktuSholat) {
    parts.push(
      "Lima waktu sholat fardhu: " +
        m.waktuSholat.map((w) => `${w.nama} ${w.rakaat} rakaat`).join(", ") +
        ".",
    );
  }
  if (m.rukun13) {
    parts.push(
      "Tiga belas rukun sholat secara berurutan: " +
        m.rukun13.map((r) => `${r.nomor}. ${r.nama}`).join(". ") +
        ".",
    );
  }
  parts.push(`Contoh sehari-hari: ${m.contohJudul}. ${m.contohKeterangan}`);
  parts.push(`Tahukah kamu? ${m.tahukahKamu}`);
  parts.push(`Rangkuman: ${m.rangkuman.join(" ")}`);
  return parts.join(" ");
}

function MateriPage() {
  const { p } = useProgress();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [gender, setGender] = useState<Gender>("L");
  const [speaking, setSpeaking] = useState(false);
  const [rukunIdx, setRukunIdx] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [view, setView] = useState<"depan" | "samping">("samping");

  const doneCount = useMemo(
    () => MATERI_LIST.filter((m) => p.materi.includes(m.id)).length,
    [p.materi],
  );
  const progressPct = Math.round((doneCount / MATERI_LIST.length) * 100);

  const currentMateri = selectedIdx !== null ? MATERI_LIST[selectedIdx] : undefined;

  useEffect(() => {
    stopSpeak();
    setSpeaking(false);
    setRukunIdx(0);
    setReplayKey((k) => k + 1);
  }, [selectedIdx]);

  useEffect(() => () => stopSpeak(), []);

  const handleStartLearning = () => {
    const firstUnfinished = MATERI_LIST.findIndex((m) => !p.materi.includes(m.id));
    setSelectedIdx(firstUnfinished >= 0 ? firstUnfinished : 0);
  };

  const toggleNarration = (text: string) => {
    if (speaking) {
      stopSpeak();
      setSpeaking(false);
      return;
    }
    if (!p.suara) return;
    setSpeaking(true);
    speakText(text, () => setSpeaking(false));
  };

  if (!currentMateri || selectedIdx === null) {
    return (
      <AppShell title="Materi Pembelajaran Sholat">
        {/* Hero Pengantar Buku Digital */}
        <section className="overflow-hidden rounded-3xl border-2 border-sky-200 bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-50 p-5 shadow-soft sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-sm font-bold text-sky-800 shadow-sm">
                <Sparkles className="h-4 w-4 text-orange-500" />
                Buku Digital Interaktif · Kelas II SD (Fase A)
              </span>
              <h2 className="text-2xl font-bold leading-tight text-primary sm:text-4xl">
                Yuk, Mengenal Sholat!
              </h2>
              <p className="text-base font-medium text-foreground/85 sm:text-lg">
                Petualangan Seru Menjadi Anak Rajin Sholat bersama karakter 3D muslim dan muslimah.
              </p>

              {/* Indikator Progres Belajar */}
              <div className="rounded-2xl border border-emerald-200 bg-white/90 p-3.5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-emerald-900 sm:text-sm">
                  <span>Progres Belajar Materi</span>
                  <span className="tabular-nums">
                    {doneCount} / {MATERI_LIST.length} Selesai ({progressPct}%)
                  </span>
                </div>
                <div className="mt-2 h-3.5 overflow-hidden rounded-full bg-emerald-100">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <BigButton variant="gold" onClick={handleStartLearning}>
                  <Play className="h-5 w-5" />
                  {doneCount > 0 && doneCount < MATERI_LIST.length
                    ? "Lanjutkan Belajar"
                    : "Mulai Belajar"}
                </BigButton>
                <div className="flex rounded-2xl border border-border bg-white/90 p-1">
                  {([
                    ["L", "👦 Laki-laki"],
                    ["P", "👧 Perempuan"],
                  ] as [Gender, string][]).map(([gVal, label]) => (
                    <button
                      key={gVal}
                      type="button"
                      onClick={() => setGender(gVal)}
                      className={`min-h-10 rounded-xl px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                        gender === gVal ? "bg-secondary text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative h-56 w-full shrink-0 overflow-hidden rounded-3xl border-4 border-white/90 bg-card shadow-soft sm:h-64 lg:h-72 lg:w-80">
              <Figure3D
                from="stand"
                to="takbir"
                playing
                replayKey={gender === "L" ? 1 : 2}
                view="depan"
                gender={gender}
              />
              <span className="absolute bottom-2.5 left-3 rounded-full bg-card/90 px-3 py-1 text-xs font-bold text-muted-foreground">
                Geser 360° untuk menyapa sahabat 3D
              </span>
            </div>
          </div>
        </section>

        {/* Daftar 6 Menu Utama Materi */}
        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-2xl font-bold text-foreground">
              <BookOpen className="h-6 w-6 text-primary" />
              Daftar 6 Materi Sholat
            </h3>
            <span className="text-sm font-semibold text-muted-foreground">
              Pilih materi untuk mulai membaca
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MATERI_LIST.map((m, idx) => {
              const isDone = p.materi.includes(m.id);
              const style = ACCENT_STYLES[m.accent];
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`group flex flex-col justify-between rounded-3xl border-2 p-5 text-left shadow-soft transition hover:-translate-y-1 ${style.card}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-extrabold tracking-wide ${style.badge}`}>
                        MATERI {m.nomor}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                          isDone
                            ? "bg-emerald-600 text-white"
                            : "bg-white/90 text-muted-foreground"
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                          </>
                        ) : (
                          <>
                            <Circle className="h-3.5 w-3.5" /> Belum
                          </>
                        )}
                      </span>
                    </div>

                    <div className="mt-3 flex items-start gap-3">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-2xl shadow-sm">
                        {m.ikon}
                      </span>
                      <div>
                        <h4 className="text-xl font-bold text-foreground group-hover:text-primary">
                          {m.judul}
                        </h4>
                        <p className="mt-1 text-sm leading-snug text-muted-foreground">
                          {m.subjudul}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-3 text-sm font-bold text-primary">
                    <span>{isDone ? "Baca lagi" : "Buka materi"}</span>
                    <ChevronRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Jembatan menuju Belajar Gerakan Sholat */}
        <section className="mt-6 flex flex-col items-start justify-between gap-3 rounded-3xl border border-border bg-card p-5 shadow-soft sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-bold text-foreground">
              Siap mempraktikkan gerakan sholat?
            </h3>
            <p className="text-sm text-muted-foreground">
              Setelah memahami materi sholat, yuk amati langsung gerakan 3D setiap rukun sholat.
            </p>
          </div>
          <Link
            to="/gerakan"
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-base font-bold text-primary-foreground btn-chunky"
          >
            <Footprints className="h-5 w-5" /> Belajar Gerakan Sholat
          </Link>
        </section>
      </AppShell>
    );
  }

  // Interactive Reader View
  const style = ACCENT_STYLES[currentMateri.accent];
  const isCompleted = p.materi.includes(currentMateri.id);
  const activeRukun = currentMateri.rukun13 ? currentMateri.rukun13[rukunIdx] : undefined;
  const activeFrom = activeRukun ? activeRukun.poseFrom : currentMateri.poseFrom;
  const activeTo = activeRukun ? activeRukun.poseTo : currentMateri.poseTo;
  const activePointing = activeRukun ? activeRukun.pointing : currentMateri.pointing;

  return (
    <AppShell title={`Materi ${currentMateri.nomor} — ${currentMateri.judul}`}>
      {/* Navigasi Atas & Progres */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            stopSpeak();
            setSelectedIdx(null);
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2 text-sm font-bold text-foreground shadow-soft hover:bg-secondary"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Materi
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-card px-3.5 py-1.5 text-xs font-bold text-muted-foreground border border-border">
            Progres: {doneCount}/{MATERI_LIST.length} selesai
          </span>
          <BigButton
            variant={speaking ? "gold" : "soft"}
            onClick={() => toggleNarration(buildNarrationText(currentMateri))}
            aria-label={speaking ? "Hentikan narasi audio" : "Dengarkan narasi materi"}
          >
            {speaking ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {speaking ? "Hentikan Audio" : "Dengarkan Materi"}
          </BigButton>
        </div>
      </div>

      {/* A. PEMBUKA MATERI */}
      <section className={`rounded-3xl border-2 p-5 shadow-soft sm:p-6 ${style.header}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${style.badge}`}>
              MATERI {currentMateri.nomor}
            </span>
            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-foreground">
              Bagian A · Pembuka Materi
            </span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
              <CheckCircle2 className="h-3.5 w-3.5" /> Sudah Selesai
            </span>
          )}
        </div>

        <div className="mt-4 flex items-start gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-3xl shadow-sm">
            {currentMateri.ikon}
          </span>
          <div>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              {currentMateri.judul}
            </h2>
            <p className="mt-1 text-lg font-bold text-primary">{currentMateri.kalimatPembuka}</p>
            <p className="mt-1.5 text-base leading-relaxed text-foreground/90">
              {currentMateri.pengantar}
            </p>
          </div>
        </div>
      </section>

      {/* Grid Utama: B (Ayo Belajar!) + C (Ilustrasi 3D & Contoh) */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        {/* B. AYO BELAJAR! */}
        <section className="space-y-4">
          <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xl font-bold text-primary">
                <span>📚</span> Ayo Belajar!
              </h3>
              <button
                type="button"
                onClick={() =>
                  toggleNarration(
                    currentMateri.poinBelajar.map((x) => `${x.judul}. ${x.isi}`).join(" "),
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary"
              >
                <Volume2 className="h-3.5 w-3.5" /> Bacakan Poin
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {currentMateri.poinBelajar.map((poin) => (
                <div
                  key={poin.judul}
                  className="flex items-start gap-3 rounded-2xl border border-border/80 bg-background/70 p-3.5"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary text-xl">
                    {poin.ikon}
                  </span>
                  <div>
                    <h4 className="text-base font-bold text-foreground sm:text-lg">
                      {poin.judul}
                    </h4>
                    <p className="mt-0.5 text-base leading-relaxed text-muted-foreground">
                      {poin.isi}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabel Kartu Mini 5 Waktu Sholat (Khusus Materi 01) */}
            {currentMateri.waktuSholat && (
              <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/80 p-4">
                <h4 className="mb-2.5 text-base font-bold text-sky-900">
                  Jadwal Sholat Fardhu Lima Waktu
                </h4>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {currentMateri.waktuSholat.map((w) => (
                    <div
                      key={w.nama}
                      className="rounded-2xl border border-sky-200 bg-white p-2.5 text-center shadow-sm"
                    >
                      <p className="text-sm font-extrabold text-primary">{w.nama}</p>
                      <p className="mt-0.5 text-lg font-bold text-orange-600">
                        {w.rakaat} Rakaat
                      </p>
                      <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                        {w.waktu}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stepper Interaktif 13 Rukun Sholat (Khusus Materi 04) */}
            {currentMateri.rukun13 && activeRukun && (
              <div className="mt-4 rounded-2xl border-2 border-orange-200 bg-orange-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-orange-950">
                    13 Rukun Sholat Berurutan (Klik nomor untuk lihat gerakan 3D)
                  </h4>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-orange-700">
                    Rukun {activeRukun.nomor} / 13
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {currentMateri.rukun13.map((r, idx) => (
                    <button
                      key={r.nomor}
                      type="button"
                      onClick={() => {
                        setRukunIdx(idx);
                        setReplayKey((k) => k + 1);
                      }}
                      className={`h-11 min-w-11 rounded-xl px-3 text-sm font-extrabold transition ${
                        idx === rukunIdx
                          ? "bg-orange-500 text-white shadow-sm"
                          : "border border-orange-200 bg-white text-foreground hover:bg-orange-100"
                      }`}
                    >
                      {r.nomor}
                    </button>
                  ))}
                </div>

                <div className="mt-3 rounded-2xl border border-orange-200 bg-white p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-orange-600">
                        Rukun ke-{activeRukun.nomor}
                      </p>
                      <h5 className="text-lg font-bold text-foreground">{activeRukun.nama}</h5>
                      <p className="mt-1 text-base text-muted-foreground">
                        {activeRukun.penjelasan}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toggleNarration(
                          `Rukun ke ${activeRukun.nomor}: ${activeRukun.nama}. ${activeRukun.penjelasan}`,
                        )
                      }
                      aria-label={`Dengarkan penjelasan ${activeRukun.nama}`}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-700 hover:bg-orange-200"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex justify-between gap-2">
                    <button
                      type="button"
                      disabled={rukunIdx === 0}
                      onClick={() => {
                        setRukunIdx((i) => Math.max(0, i - 1));
                        setReplayKey((k) => k + 1);
                      }}
                      className="rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-bold disabled:opacity-40"
                    >
                      ← Rukun Sebelumnya
                    </button>
                    <button
                      type="button"
                      disabled={rukunIdx === currentMateri.rukun13.length - 1}
                      onClick={() => {
                        setRukunIdx((i) =>
                          Math.min((currentMateri.rukun13?.length ?? 1) - 1, i + 1),
                        );
                        setReplayKey((k) => k + 1);
                      }}
                      className="rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40"
                    >
                      Rukun Berikutnya →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* C. ILUSTRASI 3D & CONTOH SEHARI-HARI */}
        <section className="space-y-4">
          <div className="rounded-3xl border border-border bg-card p-4 shadow-soft">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-primary">
                🎭 Ilustrasi Karakter 3D
              </span>
              <div className="flex rounded-xl border border-border bg-muted/50 p-0.5">
                {([
                  ["L", "👦 Laki-laki"],
                  ["P", "👧 Perempuan"],
                ] as [Gender, string][]).map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setGender(v)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      gender === v ? "bg-white text-primary shadow-sm" : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative h-[300px] overflow-hidden rounded-2xl border-2 border-gold/40 sm:h-[340px]">
              <Figure3D
                from={activeFrom}
                to={activeTo}
                alt={currentMateri.poseAlt}
                playing
                replayKey={replayKey}
                view={view}
                pointing={activePointing}
                gender={gender}
              />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                Geser untuk memutar 360°
              </span>
              <div className="absolute bottom-2.5 right-2.5 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setReplayKey((k) => k + 1)}
                  className="inline-flex items-center gap-1 rounded-xl bg-card/95 px-2.5 py-1 text-xs font-bold text-foreground shadow-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Ulang
                </button>
                {(["depan", "samping"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setView(v)}
                    className={`rounded-xl px-2.5 py-1 text-xs font-bold capitalize shadow-sm ${
                      view === v ? "bg-primary text-primary-foreground" : "bg-card/95 text-foreground"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {activeRukun && (
              <p className="mt-2.5 rounded-xl bg-orange-50 px-3 py-2 text-center text-sm font-bold text-orange-900">
                Memperagakan Rukun {activeRukun.nomor}: {activeRukun.nama}
              </p>
            )}
          </div>

          {/* Contoh Kehidupan Sehari-hari */}
          <div className="rounded-3xl border border-sky-200 bg-sky-50/70 p-5 shadow-soft">
            <h3 className="text-lg font-bold text-sky-950">🏡 {currentMateri.contohJudul}</h3>
            <p className="mt-1 text-base text-sky-900/85">{currentMateri.contohKeterangan}</p>
            <ul className="mt-3 space-y-2">
              {currentMateri.contohLangkah.map((step, i) => (
                <li
                  key={step}
                  className="flex items-start gap-2.5 rounded-2xl bg-white/90 px-3.5 py-2.5 text-sm font-medium text-foreground shadow-sm sm:text-base"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sky-600 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* D. TAHUKAH KAMU? & E. RANGKUMAN */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border-2 border-orange-200 bg-orange-50/80 p-5 shadow-soft">
          <h3 className="flex items-center gap-2 text-lg font-bold text-orange-900">
            <Lightbulb className="h-5 w-5 text-orange-500" /> Tahukah Kamu?
          </h3>
          <p className="mt-2 text-base leading-relaxed text-orange-950/90">
            {currentMateri.tahukahKamu}
          </p>
        </section>

        <section className="rounded-3xl border-2 border-emerald-200 bg-emerald-50/80 p-5 shadow-soft">
          <h3 className="flex items-center gap-2 text-lg font-bold text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Rangkuman Materi
          </h3>
          <ul className="mt-2 space-y-1.5 text-base text-emerald-950/90">
            {currentMateri.rangkuman.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 font-bold text-emerald-600">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Kontrol Selesai & Navigasi Antar Materi */}
      <div className="mt-6 flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <BigButton
          variant="soft"
          disabled={selectedIdx === 0}
          onClick={() => setSelectedIdx((i) => (i !== null && i > 0 ? i - 1 : 0))}
        >
          <ChevronLeft /> Materi Sebelumnya
        </BigButton>

        <BigButton
          variant={isCompleted ? "soft" : "gold"}
          onClick={() => {
            if (isCompleted) unmarkMateri(currentMateri.id);
            else markItem("materi", currentMateri.id);
          }}
        >
          <CheckCircle2 />
          {isCompleted ? "Materi Sudah Selesai (Batalkan)" : "Tandai Materi Selesai"}
        </BigButton>

        {selectedIdx < MATERI_LIST.length - 1 ? (
          <BigButton
            onClick={() => {
              markItem("materi", currentMateri.id);
              setSelectedIdx((i) => (i !== null ? Math.min(MATERI_LIST.length - 1, i + 1) : 0));
            }}
          >
            Materi Selanjutnya <ChevronRight />
          </BigButton>
        ) : (
          <Link
            to="/gerakan"
            onClick={() => markItem("materi", currentMateri.id)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-base font-bold text-primary-foreground btn-chunky"
          >
            <Footprints className="h-5 w-5" /> Belajar Gerakan Sholat <ChevronRight />
          </Link>
        )}
      </div>
    </AppShell>
  );
}
