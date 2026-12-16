import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import Figure3D, { type Gender } from "@/components/Figure3D";
import { AppShell, BigButton } from "@/components/AppShell";
import { PRAKTIK, gerakanById, bacaanById } from "@/lib/salat-data";
import { updateProgress, speak, stopSpeak } from "@/lib/progress";

export const Route = createFileRoute("/praktik")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Praktik Sholat Subuh 3D — SHOLAT 3D" },
      { name: "description", content: "Ikuti praktik sholat Subuh dua rakaat bersama karakter 3D." },
      { property: "og:title", content: "Praktik Sholat 3D" },
      { property: "og:description", content: "Praktik sholat Subuh 2 rakaat bersama karakter 3D." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PraktikPage,
});

const STEP_MS = 5500;

function PraktikPage() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [done, setDone] = useState(false);
  const [gender, setGender] = useState<Gender>("L");
  const timer = useRef<number | null>(null);
  const s = PRAKTIK[step]!;
  const g = gerakanById(s.gerakan);
  const prevPose = step === 0 ? "stand" : gerakanById(PRAKTIK[step - 1]!.gerakan).pose;
  const b = bacaanById(g.bacaan[g.bacaan.length - 1]!);

  useEffect(() => {
    if (!playing) return;
    speak(b.arab, b.latin);
    timer.current = window.setTimeout(() => {
      if (step < PRAKTIK.length - 1) setStep(step + 1);
      else {
        setPlaying(false);
        setDone(true);
        updateProgress((p) => ({ ...p, praktik: p.praktik + 1 }));
      }
    }, STEP_MS);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [step, playing]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => stopSpeak(), []);

  return (
    <AppShell title="Praktik Sholat 3D">
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="relative h-[300px] overflow-hidden rounded-3xl border-4 border-gold/50 shadow-soft sm:h-[480px]">
          <Figure3D from={prevPose} to={g.pose} alt={g.alt} playing replayKey={step} view="samping" pointing={g.pointing} gender={gender} />
          <div className="absolute right-3 top-3 flex rounded-2xl border border-border bg-card/90 p-1">
            {([["L", "👦"], ["P", "👧"]] as [Gender, string][]).map(([v, label]) => (
              <button key={v} onClick={() => setGender(v)} aria-label={v === "L" ? "Karakter laki-laki" : "Karakter perempuan"} className={`min-h-9 min-w-9 rounded-xl px-2.5 py-1 text-sm font-bold ${gender === v ? "bg-secondary" : ""}`}>
                {label}
              </button>
            ))}
          </div>
          {done && (
            <div className="absolute inset-0 grid place-items-center bg-background/80 p-6 text-center animate-pop">
              <div>
                <p className="text-5xl">🌟</p>
                <h2 className="mt-2 text-2xl font-bold text-primary sm:text-3xl">Masya Allah, hebat!</h2>
                <p className="mt-1 text-sm sm:text-base">Kamu sudah menyelesaikan praktik sholat Subuh.</p>
              </div>
            </div>
          )}
        </div>
        <div className="space-y-3">
          <div className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-5">
            <p className="text-sm font-bold tabular-nums text-gold-foreground">Langkah {step + 1} / {PRAKTIK.length}</p>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${((step + 1) / PRAKTIK.length) * 100}%` }} />
            </div>
            <h2 className="mt-3 text-xl font-bold sm:text-2xl">{s.label}</h2>
            <p className="arabic mt-2 text-right text-xl line-clamp-3 sm:text-2xl">{b.arab}</p>
            <p className="text-xs italic text-muted-foreground line-clamp-3 sm:text-sm">{b.latin}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <BigButton variant="gold" onClick={() => { if (done) { setDone(false); setStep(0); } setPlaying((v) => !v); if (playing) stopSpeak(); }}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {playing ? "Jeda" : step === 0 && !done ? "Mulai Sholat" : "Lanjut"}
            </BigButton>
            <BigButton variant="soft" disabled={step === PRAKTIK.length - 1} onClick={() => setStep(step + 1)}><SkipForward className="h-4 w-4" /> Lewati</BigButton>
            <BigButton variant="soft" onClick={() => { stopSpeak(); setPlaying(false); setDone(false); setStep(0); }}><RotateCcw className="h-4 w-4" /> Ulang</BigButton>
          </div>
          <ol className="max-h-52 space-y-1 overflow-y-auto rounded-2xl border border-border bg-card p-2.5 text-sm sm:max-h-56 sm:p-3">
            {PRAKTIK.map((x, k) => (
              <li key={k}>
                <button onClick={() => setStep(k)} className={`min-h-9 w-full rounded-xl px-3 py-1.5 text-left ${k === step ? "bg-secondary font-bold text-primary" : k < step ? "text-muted-foreground" : ""}`}>
                  {k + 1}. {x.label}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </AppShell>
  );
}
