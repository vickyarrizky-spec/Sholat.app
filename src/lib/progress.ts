import { useEffect, useState, useCallback } from "react";
import type { CameraSessionReport } from "@/lib/camera-practice";

export type Progress = {
  materi: string[];
  gerakan: string[];
  bacaan: string[];
  praktik: number;
  kuisTerbaik: number;
  urutanSelesai: boolean;
  suara: boolean;
  namaSiswa?: string | undefined;
  kameraLaporan?: CameraSessionReport | null | undefined;
};

const KEY = "salat3d-progress";
const empty: Progress = {
  materi: [],
  gerakan: [],
  bacaan: [],
  praktik: 0,
  kuisTerbaik: 0,
  urutanSelesai: false,
  suara: true,
  namaSiswa: "Ahmad",
  kameraLaporan: null,
};

export function readProgress(): Progress {
  if (typeof window === "undefined") return empty;
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return empty;
  }
}

function write(p: Progress) {
  localStorage.setItem(KEY, JSON.stringify(p));
  window.dispatchEvent(new Event("salat3d-progress"));
}

export function updateProgress(fn: (p: Progress) => Progress) {
  write(fn(readProgress()));
}

export function markItem(kind: "materi" | "gerakan" | "bacaan", id: string) {
  updateProgress((p) => (p[kind].includes(id) ? p : { ...p, [kind]: [...p[kind], id] }));
}

export function unmarkMateri(id: string) {
  updateProgress((p) => ({ ...p, materi: p.materi.filter((x) => x !== id) }));
}

export function useProgress() {
  const [p, setP] = useState<Progress>(empty);
  useEffect(() => {
    const sync = () => setP(readProgress());
    sync();
    window.addEventListener("salat3d-progress", sync);
    return () => window.removeEventListener("salat3d-progress", sync);
  }, []);
  const reset = useCallback(() => write(empty), []);
  return { p, reset };
}

/** Membacakan teks dengan suara peramban (Arab jika tersedia, lalu Indonesia). */
export function speak(arab: string, latin: string, onEnd?: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (!readProgress().suara) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const voices = synth.getVoices();
  const ar = voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
  const u = new SpeechSynthesisUtterance(ar ? arab : latin);
  u.lang = ar ? ar.lang : "id-ID";
  if (ar) u.voice = ar;
  u.rate = 0.75;
  if (onEnd) u.onend = onEnd;
  synth.speak(u);
}

/** Membacakan teks bahasa Indonesia (panduan, penjelasan, instruksi). */
export function speakText(text: string, onEnd?: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (!readProgress().suara) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "id-ID";
  u.rate = 0.9;
  if (onEnd) u.onend = onEnd;
  synth.speak(u);
}

export function stopSpeak() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
