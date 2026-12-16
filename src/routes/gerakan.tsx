import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, TriangleAlert, Volume2 } from "lucide-react";
import Figure3D, { type Gender } from "@/components/Figure3D";
import { AppShell, BigButton } from "@/components/AppShell";
import { BacaanCard } from "@/components/BacaanCard";
import { GERAKAN, bacaanById } from "@/lib/salat-data";
import { markItem, speakText, stopSpeak } from "@/lib/progress";

export const Route = createFileRoute("/gerakan")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Belajar Gerakan Sholat 3D — SHOLAT 3D" },
      { name: "description", content: "Amati karakter 3D memperagakan setiap gerakan sholat dari berbagai sudut." },
      { property: "og:title", content: "Belajar Gerakan Sholat 3D" },
      { property: "og:description", content: "Karakter 3D memperagakan gerakan sholat fardu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GerakanPage,
});

type View = "depan" | "samping" | "atas";

function GerakanPage() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [replay, setReplay] = useState(0);
  const [view, setView] = useState<View>("samping");
  const [gender, setGender] = useState<Gender>("L");
  const g = GERAKAN[i]!;

  useEffect(() => { markItem("gerakan", g.id); setPlaying(true); }, [g.id]);

  return (
    <AppShell title="Belajar Gerakan Sholat">
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {GERAKAN.map((x, k) => (
          <button
            key={x.id}
            onClick={() => setI(k)}
            className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-bold ${k === i ? "bg-primary text-primary-foreground" : "bg-card border border-border"}`}
          >
            {k + 1}. {x.nama}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="relative h-[300px] overflow-hidden rounded-3xl border-4 border-gold/50 shadow-soft sm:h-[460px]">
            <Figure3D from={g.from} to={g.pose} alt={g.alt} playing={playing} replayKey={replay} view={view} pointing={g.pointing} gender={gender} />
            <span className="absolute left-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-bold text-muted-foreground sm:px-3 sm:text-xs">
              Geser 360°
            </span>
            <div className="absolute right-2.5 top-2.5 flex rounded-2xl border border-border bg-card/90 p-1 sm:right-3 sm:top-3">
              {([["L", "👦 Laki-laki"], ["P", "👧 Perempuan"]] as [Gender, string][]).map(([v, label]) => (
                <button key={v} onClick={() => setGender(v)} className={`min-h-9 rounded-xl px-2.5 py-1 text-xs font-bold whitespace-nowrap ${gender === v ? "bg-secondary text-primary" : "text-muted-foreground"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <BigButton onClick={() => setPlaying((v) => !v)} aria-label={playing ? "Jeda" : "Putar"}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {playing ? "Jeda" : "Putar"}
            </BigButton>
            <BigButton variant="soft" onClick={() => { setReplay((r) => r + 1); setPlaying(true); }}>
              <RotateCcw className="h-4 w-4" /> Ulangi
            </BigButton>
            <BigButton variant="soft" onClick={() => speakText(`${g.nama}. ${g.penjelasan}`)} aria-label="Dengarkan panduan">
              <Volume2 className="h-4 w-4" /> Panduan
            </BigButton>
            <div className="flex w-full justify-center rounded-2xl border border-border bg-card p-1 sm:ml-auto sm:w-auto">
              {(["depan", "samping", "atas"] as View[]).map((v) => (
                <button key={v} onClick={() => setView(v)} className={`min-h-10 flex-1 rounded-xl px-3 py-1.5 text-sm font-bold capitalize sm:flex-initial ${view === v ? "bg-secondary text-primary" : ""}`}>
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="rounded-3xl bg-primary p-4 text-primary-foreground shadow-soft sm:p-5">
            <p className="text-sm opacity-80">Gerakan {i + 1} dari {GERAKAN.length}</p>
            <h2 className="text-2xl font-bold sm:text-3xl">{g.nama}</h2>
            <p className="mt-2 text-base leading-relaxed sm:text-lg">{g.penjelasan}</p>
          </div>
          {g.kesalahan.length > 0 && (
            <div className="rounded-3xl border border-gold/60 bg-accent p-4 shadow-soft sm:p-5">
              <h3 className="flex items-center gap-2 text-lg font-bold text-accent-foreground">
                <TriangleAlert className="h-5 w-5" /> Kesalahan yang Sering Terjadi
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-accent-foreground sm:text-base">
                {g.kesalahan.map((k) => <li key={k}>{k}</li>)}
              </ul>
            </div>
          )}
          {g.bacaan.map((id) => <BacaanCard key={id} b={bacaanById(id)} compact />)}
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:justify-between">
        <BigButton variant="soft" disabled={i === 0} onClick={() => { stopSpeak(); setI(i - 1); }}>
          <ChevronLeft className="h-4 w-4 shrink-0" /> <span className="truncate">Sebelumnya</span>
        </BigButton>
        <BigButton disabled={i === GERAKAN.length - 1} onClick={() => { stopSpeak(); setI(i + 1); }}>
          <span className="truncate">Berikutnya</span> <ChevronRight className="h-4 w-4 shrink-0" />
        </BigButton>
      </div>
      <p className="mt-5 rounded-2xl bg-accent px-4 py-3 text-sm text-accent-foreground">
        Catatan untuk guru & orang tua: beberapa rincian gerakan dapat berbeda sesuai tuntunan fikih yang dipelajari. Sesuaikan dengan materi PAI di sekolah.
      </p>
    </AppShell>
  );
}
