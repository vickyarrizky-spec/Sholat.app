import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Home, HelpCircle, Map, Trophy, LockKeyhole, Check, Play, Pause, Volume2, VolumeX, Footprints, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdventure } from "./useAdventure";
import { AdventureAudio } from "./audio";
import { AdventureScene, type SceneHandle } from "./scene/AdventureScene";
import { completedLocations, highestLocation, LOCATIONS, locationComplete, locationUnlocked, nearbyMission, score, submitAnswer, TOTAL_MISSIONS, type Input } from "./sim/adventure";
import { updateProgress, useProgress } from "@/lib/progress";

type Modal = "avatar" | "help" | "map" | "reward" | "question" | null;
export function AdventureGame() {
  const { save, update, ready, storageError } = useAdventure(); const { p } = useProgress();
  const [location, setLocation] = useState(0), [started, setStarted] = useState(false), [modal, setModal] = useState<Modal>("avatar");
  const [near, setNear] = useState<number | null>(null), [mission, setMission] = useState(0), [feedback, setFeedback] = useState<"right" | "wrong" | null>(null), [paused, setPaused] = useState(false), [running, setRunning] = useState(false);
  const input = useRef<Input>({ forward: 0, right: 0, run: false }), handle = useRef<SceneHandle | null>(null), audio = useRef<AdventureAudio | null>(null);
  const latest = useRef({ save, location }); latest.current = { save, location };
  const onNear = useCallback((n: number | null) => setNear(n), []);
  useEffect(() => { audio.current = new AdventureAudio(); return () => audio.current?.dispose(); }, []);
  useEffect(() => { if (started) audio.current?.start(p.suara && !paused, location); }, [p.suara, started, paused, location]);
  useEffect(() => { const hide = () => { if (document.hidden) { setPaused(true); input.current = { forward: 0, right: 0, run: false }; } }; document.addEventListener("visibilitychange", hide); return () => document.removeEventListener("visibilitychange", hide); }, []);
  const openQuestion = useCallback(() => {
    const player = handle.current?.player;
    const current = player ? nearbyMission(player, LOCATIONS[location]?.missions.length ?? 0) : null;
    if (current !== null && !modal && !paused) { setMission(current); setFeedback(null); setModal("question"); }
  }, [location, modal, paused]);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.code === "KeyE" || e.code === "Space") { e.preventDefault(); openQuestion(); } }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [openQuestion]);
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const w = window as Window & { __game?: unknown };
    w.__game = { get state() { return { ...latest.current, player: handle.current?.player }; }, sim: (seconds: number) => handle.current?.sim(seconds), approach: (m: number) => handle.current?.approach(m) };
    return () => { delete w.__game; };
  }, []);
  const level = LOCATIONS[location]; const question = level?.missions[mission];
  if (!level) return null;
  const start = () => { const loc = highestLocation(save); setLocation(loc); setStarted(true); setModal(null); audio.current?.start(p.suara, loc); };
  const answer = (index: number) => {
    const result = submitAnswer(save, location, mission, index); setFeedback(result.correct ? "right" : "wrong");
    if (result.correct) { update(result.save); if (result.awarded) audio.current?.celebrate(); }
  };
  const closeQuestion = () => { setFeedback(null); setModal(locationComplete(save, location) ? "reward" : null); };
  const changeLocation = (index: number) => { if (locationUnlocked(save, index)) { setLocation(index); setNear(null); setModal(null); setPaused(false); } };
  const control = (forward: number, right: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); input.current = { forward, right, run: running }; },
    onPointerUp: () => { input.current.forward = 0; input.current.right = 0; },
    onPointerCancel: () => { input.current.forward = 0; input.current.right = 0; },
    onLostPointerCapture: () => { input.current.forward = 0; input.current.right = 0; },
  });
  return <main className="mx-auto max-w-7xl pb-6">
    <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
      <div className="flex min-w-0 items-center gap-3"><Button asChild variant="outline" size="icon" className="h-12 w-12 rounded-2xl" title="Beranda"><Link to="/" aria-label="Beranda"><Home /></Link></Button><div><p className="text-xs font-bold text-primary">SHOLAT 3D</p><h1 className="text-xl font-semibold sm:text-2xl">Petualangan Sahabat Sholat</h1></div></div>
      <div className="flex gap-2"><Button variant="outline" size="icon" className="h-11 w-11 rounded-xl" onClick={() => setModal("map")} aria-label="Peta petualangan" title="Peta petualangan"><Map /></Button><Button variant="outline" size="icon" className="h-11 w-11 rounded-xl" onClick={() => { updateProgress(x => ({ ...x, suara: !x.suara })); audio.current?.start(!p.suara && started, location); }} aria-label={p.suara ? "Matikan musik" : "Nyalakan musik"} title="Musik">{p.suara ? <Volume2 /> : <VolumeX />}</Button><Button variant="outline" size="icon" className="h-11 w-11 rounded-xl" onClick={() => setModal("help")} aria-label="Petunjuk bermain" title="Petunjuk bermain"><HelpCircle /></Button></div>
    </header>
    {storageError && <p role="alert" className="px-4 py-2 text-destructive">Progres belum dapat disimpan di browser ini. Jangan tutup halaman dahulu.</p>}
    <section className="adventure-world">
      {ready && <AdventureScene location={location} avatar={save.avatar} completed={save.completed} input={input} paused={!started || paused || modal !== null} onNear={onNear} handle={handle} />}
      <div className="adventure-hud flex items-start justify-between gap-3">
        <div className="rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-soft"><p className="text-xs font-bold text-primary">LEVEL {location + 1} · {level.title}</p><h2 className="text-xl font-semibold">{level.name}</h2><p className="mt-1 text-sm">{level.missions.filter(q => save.completed.includes(q.id)).length}/{level.missions.length} misi selesai</p></div>
        <div className="flex items-center gap-2 rounded-2xl bg-card/95 px-3 py-3 font-bold shadow-soft"><Trophy className="text-gold" /><span>{score(save)}</span></div>
      </div>
      {started && !modal && <>
        <div className="absolute bottom-6 left-3 sm:left-6"><div className="adventure-pad"><span /><Button {...control(1, 0)} aria-label="Bergerak maju"><ArrowUp /></Button><span /><Button {...control(0, -1)} aria-label="Bergerak kiri"><ArrowLeft /></Button><Button variant="outline" aria-label={paused ? "Lanjutkan permainan" : "Jeda permainan"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</Button><Button {...control(0, 1)} aria-label="Bergerak kanan"><ArrowRight /></Button><span /><Button {...control(-1, 0)} aria-label="Bergerak mundur"><ArrowDown /></Button><span /></div></div>
        <div className="absolute bottom-8 right-3 flex flex-col items-end gap-3 sm:right-6"><Button variant={running ? "default" : "outline"} className="h-14 rounded-2xl px-5 text-base" aria-pressed={running} onClick={() => { setRunning(!running); input.current.run = !running; }}><Footprints />{running ? "Berlari" : "Berjalan"}</Button><Button className="h-14 rounded-2xl px-5 text-base shadow-soft" disabled={near === null || paused} onClick={openQuestion}><Sparkles />{near === null ? "Jelajahi" : "Buka misi"}</Button></div>
        {paused && <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-card px-6 py-4 text-xl font-bold shadow-soft">Permainan dijeda</div>}
      </>}
      {modal && <div className="absolute inset-0 z-10 flex items-center justify-center overflow-y-auto bg-foreground/25 p-4 backdrop-blur-sm">
        <div role="dialog" aria-modal="true" aria-label={modal === "question" ? "Misi sholat" : "Petualangan Sahabat Sholat"} className="relative max-h-full w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-border bg-card p-5 shadow-soft sm:p-7">
          {modal !== "avatar" && <Button variant="ghost" size="icon" className="absolute right-3 top-3" aria-label="Tutup" onClick={() => setModal(started ? null : "avatar")}><X /></Button>}
          {modal === "avatar" && <><p className="font-bold text-primary">Bismillah, ayo berpetualang!</p><h2 className="mt-2 text-3xl font-semibold">Pilih sahabatmu</h2><div className="my-6 grid grid-cols-2 gap-3">{(["L", "P"] as const).map(g => <Button key={g} variant={save.avatar === g ? "default" : "outline"} className="h-20 whitespace-normal rounded-2xl text-lg" aria-pressed={save.avatar === g} onClick={() => update({ ...save, avatar: g })}>{g === "L" ? "Anak laki-laki" : "Anak perempuan"}{save.avatar === g && <Check />}</Button>)}</div><Button className="h-14 w-full rounded-2xl text-lg" disabled={!ready} onClick={start}><Play />{save.completed.length ? "Lanjutkan petualangan" : "Mulai petualangan"}</Button><p className="mt-4 text-center text-sm text-muted-foreground">Progres tersimpan di browser perangkat ini.</p></>}
          {modal === "help" && <><h2 className="pr-8 text-2xl font-semibold">Petunjuk bermain</h2><ol className="mt-4 list-decimal space-y-3 pl-5"><li>Jelajahi taman dengan tombol arah. Di laptop, gunakan W, A, S, D atau tombol panah.</li><li>Pilih Berlari atau tahan Shift untuk bergerak lebih cepat.</li><li>Dekati tanda koin emas, lalu pilih Buka misi atau tekan E.</li><li>Jawab pertanyaannya. Jika salah, baca penjelasan dan coba lagi.</li><li>Selesaikan semua misi untuk mendapat hadiah dan membuka lokasi berikutnya.</li></ol><p className="mt-4 text-sm text-muted-foreground">Belajar bersama guru atau orang tua. Game bukan penilaian sah atau tidaknya sholat.</p></>}
          {modal === "map" && <><h2 className="pr-8 text-2xl font-semibold">Peta petualangan</h2><div className="mt-5 space-y-2">{LOCATIONS.map((l, i) => <Button key={l.name} variant={i === location ? "default" : "outline"} disabled={!started || !locationUnlocked(save, i)} className="h-auto min-h-16 w-full justify-start whitespace-normal rounded-xl p-3 text-left" onClick={() => changeLocation(i)}>{locationComplete(save, i) ? <Check /> : locationUnlocked(save, i) ? <Map /> : <LockKeyhole />}<span><span className="block font-bold">{i + 1}. {l.name}</span><span className="block text-xs">{l.title}</span></span></Button>)}</div><p className="mt-4 font-bold">{score(save)} poin · {completedLocations(save)}/5 penghargaan</p></>}
          {modal === "question" && question && <><p className="font-bold text-primary">Misi {mission + 1} · {level.name}</p><h2 className="mt-3 pr-2 text-2xl font-semibold">{question.prompt}</h2><div className="mt-5 space-y-3">{question.options.map((text, i) => <Button key={text} variant="outline" disabled={feedback === "right"} className="h-auto min-h-14 w-full justify-start whitespace-normal rounded-xl px-4 py-3 text-left text-base" onClick={() => answer(i)}><span className="font-bold text-primary">{String.fromCharCode(65 + i)}.</span>{text}</Button>)}</div>{feedback && <div role="status" className={`mt-5 rounded-xl border p-4 animate-pop ${feedback === "right" ? "border-primary bg-secondary" : "border-gold bg-accent"}`}><p className="font-bold">{feedback === "right" ? "Hebat! Jawabanmu benar." : "Belum tepat. Yuk, coba lagi!"}</p><p className="mt-2">{question.explanation}</p>{feedback === "right" && <Button className="mt-4 h-12 rounded-xl" onClick={closeQuestion}><Check />Lanjutkan</Button>}</div>}</>}
          {modal === "reward" && <div className="text-center"><Trophy className="mx-auto h-16 w-16 text-gold" /><p className="mt-4 font-bold text-primary">Level {location + 1} selesai!</p><h2 className="mt-2 text-3xl font-semibold">{level.reward}</h2><p className="mt-3">Kamu menjadi {level.title}!</p><p className="my-4 text-xl font-bold">{score(save)} poin terkumpul</p>{location < 4 ? <Button className="h-14 rounded-2xl text-base" onClick={() => changeLocation(location + 1)}>Ke {LOCATIONS[location + 1]?.name}<ArrowRight /></Button> : <><p className="mb-4">Selamat, semua lokasi telah kamu selesaikan!</p><Button asChild className="h-14 rounded-2xl"><Link to="/progres"><Trophy />Lihat progresku</Link></Button></>}</div>}
        </div>
      </div>}
    </section>
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 text-sm"><span className="font-bold">{save.completed.length}/{TOTAL_MISSIONS} misi · {completedLocations(save)}/5 penghargaan</span><Button asChild variant="link"><Link to="/progres">Progres Belajarku <ArrowRight /></Link></Button></div>
  </main>;
}