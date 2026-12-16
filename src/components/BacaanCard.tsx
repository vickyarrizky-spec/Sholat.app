import { useState } from "react";
import { Play, Square } from "lucide-react";
import type { Bacaan } from "@/lib/salat-data";
import { markItem, speak, stopSpeak, readProgress } from "@/lib/progress";

export function BacaanCard({ b, compact }: { b: Bacaan; compact?: boolean }) {
  const [on, setOn] = useState(false);
  const toggle = () => {
    if (on) { stopSpeak(); setOn(false); return; }
    markItem("bacaan", b.id);
    if (!readProgress().suara) return;
    setOn(true);
    speak(b.arab, b.latin, () => setOn(false));
  };
  return (
    <div className="rounded-3xl border border-border bg-card p-4 shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-primary">{b.judul}</h3>
        <button
          onClick={toggle}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-sm font-bold text-gold-foreground"
        >
          {on ? <Square size={16} /> : <Play size={16} />} {on ? "Berhenti" : "Dengarkan"}
        </button>
      </div>
      <p className={`arabic mt-3 text-right text-foreground ${compact ? "text-2xl" : "text-3xl"}`}>{b.arab}</p>
      <p className="mt-2 italic text-muted-foreground">{b.latin}</p>
      <p className="mt-2 rounded-2xl bg-muted px-3 py-2 text-sm">
        <b>Artinya:</b> {b.arti}
      </p>
    </div>
  );
}
