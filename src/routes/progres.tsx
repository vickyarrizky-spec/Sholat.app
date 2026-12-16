import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, BigButton } from "@/components/AppShell";
import { useProgress } from "@/lib/progress";
import { BACAAN, GERAKAN } from "@/lib/salat-data";
import { useAdventure } from "@/game/useAdventure";
import { completedLocations, LOCATIONS, locationComplete, score, TOTAL_MISSIONS } from "@/game/sim/adventure";
import { usePetualangan } from "@/game/usePetualangan";
import {
  allLevelsCompleted,
  formatDurationId,
  PETUALANGAN_LEVELS,
  totalStarsEarned,
} from "@/game/sim/petualangan";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/progres")({
  head: () => ({
    meta: [
      { title: "Progres Belajarku — SHOLAT 3D" },
      { name: "description", content: "Lihat kemajuan belajar sholat, rekap Negeri Petualangan Sahabat Sholat, dan lencana yang sudah didapat." },
      { property: "og:title", content: "Progres Belajarku" },
      { property: "og:description", content: "Kemajuan belajar dan lencana penghargaan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgresPage,
});

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div>
      <div className="flex justify-between font-bold">
        <span>{label}</span>
        <span>
          {value}/{max}
        </span>
      </div>
      <div className="mt-1 h-4 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function ProgresPage() {
  const { p, reset } = useProgress();
  const { save: legacySave } = useAdventure();
  const { save: petualanganSave } = usePetualangan();

  const badges = [
    { e: "🧍", nama: "Pengamat Gerakan", ok: p.gerakan.length >= GERAKAN.length },
    { e: "📖", nama: "Pembaca Hebat", ok: p.bacaan.length >= BACAAN.length },
    { e: "🕌", nama: "Ahli Praktik", ok: p.praktik >= 1 },
    { e: "🏆", nama: "Juara Kuis", ok: p.kuisTerbaik >= 80 },
    { e: "🧩", nama: "Ahli Urutan", ok: p.urutanSelesai },
  ];

  const petualanganStars = totalStarsEarned(petualanganSave);
  const certificateDone = allLevelsCompleted(petualanganSave);

  return (
    <AppShell title="Progres Belajarku">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-soft">
          <Bar label="Gerakan dipelajari" value={p.gerakan.length} max={GERAKAN.length} />
          <Bar label="Bacaan didengarkan" value={p.bacaan.length} max={BACAAN.length} />
          <div className="flex justify-between rounded-2xl bg-muted p-3 font-bold">
            <span>Praktik selesai</span>
            <span>{p.praktik}x</span>
          </div>
          <div className="flex justify-between rounded-2xl bg-muted p-3 font-bold">
            <span>Nilai kuis terbaik</span>
            <span>{p.kuisTerbaik}</span>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-xl font-semibold">Lencanaku</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {badges.map((b) => (
              <div
                key={b.nama}
                className={`rounded-2xl border-2 p-3 text-center ${
                  b.ok ? "border-gold bg-accent" : "border-border opacity-40 grayscale"
                }`}
              >
                <p className="text-4xl">{b.e}</p>
                <p className="mt-1 text-sm font-bold">{b.nama}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rekap Negeri Petualangan Sahabat Sholat (Genuine Recorded Progress & History) */}
      <section className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-semibold">Rekap Negeri Petualangan Sahabat Sholat</h2>
            <p className="text-sm text-muted-foreground">
              Siswa: <strong className="text-foreground">{petualanganSave.studentName}</strong> ·{" "}
              {certificateDone ? "🏅 Sertifikat Sahabat Sholat Tercapai" : "Selesaikan 5 level untuk meraih sertifikat"}
            </p>
          </div>
          <Button asChild className="h-11 rounded-2xl">
            <Link to="/petualangan">Mainkan Petualangan</Link>
          </Button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          <div className="rounded-2xl bg-secondary/50 p-3">
            <p className="text-xs text-muted-foreground">Level Selesai</p>
            <p className="text-xl font-bold tabular-nums text-primary">
              {petualanganSave.completedLevels.length}/{PETUALANGAN_LEVELS.length}
            </p>
          </div>
          <div className="rounded-2xl bg-accent/60 p-3">
            <p className="text-xs text-muted-foreground">Koin Bintang</p>
            <p className="text-xl font-bold tabular-nums text-gold-foreground">{petualanganSave.coins}</p>
          </div>
          <div className="rounded-2xl bg-muted p-3">
            <p className="text-xs text-muted-foreground">Total Skor</p>
            <p className="text-xl font-bold tabular-nums">{petualanganSave.totalScore}</p>
          </div>
          <div className="rounded-2xl bg-muted p-3">
            <p className="text-xs text-muted-foreground">Total Bintang</p>
            <p className="text-xl font-bold tabular-nums">⭐ {petualanganStars}/15</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {PETUALANGAN_LEVELS.map((lvl) => {
            const done = petualanganSave.completedLevels.includes(lvl.id);
            const res = petualanganSave.levelResults[lvl.id];
            return (
              <div
                key={lvl.id}
                className={`rounded-2xl border p-3 text-center ${
                  done ? "border-gold bg-accent" : "border-border bg-muted text-muted-foreground"
                }`}
              >
                <p className="text-xs font-bold">{lvl.name}</p>
                <p className="mt-1 text-sm font-bold">{res ? `⭐ ${res.bestStars}/3 · ${res.bestScore}` : "Belum selesai"}</p>
                <p className="mt-0.5 text-[11px]">{lvl.badge}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-5">
          <h3 className="text-base font-bold">Riwayat Permainan (Guru & Orang Tua)</h3>
          {petualanganSave.history.length === 0 ? (
            <p className="mt-2 rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              Belum ada riwayat permainan yang tercatat. Selesaikan misi di Negeri Petualangan Sahabat Sholat untuk melihat hasil belajar di sini.
            </p>
          ) : (
            <div className="mt-2 overflow-x-auto rounded-2xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted text-xs font-bold text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">Siswa</th>
                    <th className="px-3 py-2">Level</th>
                    <th className="px-3 py-2">Benar / Salah</th>
                    <th className="px-3 py-2">Nilai</th>
                    <th className="px-3 py-2">Bintang</th>
                    <th className="px-3 py-2">Durasi</th>
                    <th className="px-3 py-2">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {petualanganSave.history.map((h) => (
                    <tr key={h.id} className="bg-card">
                      <td className="px-3 py-2 font-semibold">{h.studentName}</td>
                      <td className="px-3 py-2">{h.levelName}</td>
                      <td className="px-3 py-2">
                        {h.correctCount} / {h.wrongCount}
                      </td>
                      <td className="px-3 py-2 font-bold text-primary">{h.finalScore}</td>
                      <td className="px-3 py-2">{"⭐".repeat(h.stars)}</td>
                      <td className="px-3 py-2">{formatDurationId(h.durationSeconds)}</td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">
                        {new Date(h.finishedAtIso).toLocaleString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {legacySave.completed.length > 0 && (
        <section className="mt-6 border-t border-border pt-5">
          <h2 className="text-xl font-semibold">Misi Belajar Terdahulu</h2>
          <div className="mt-3">
            <Bar label="Misi selesai" value={legacySave.completed.length} max={TOTAL_MISSIONS} />
          </div>
          <p className="mt-3 font-bold">
            {score(legacySave)} poin · {completedLocations(legacySave)}/5 level selesai
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {LOCATIONS.map((l, i) => (
              <div
                key={l.name}
                className={`rounded-2xl border p-3 text-center ${
                  locationComplete(legacySave, i) ? "border-gold bg-accent" : "border-border bg-muted text-muted-foreground"
                }`}
              >
                <p className="font-bold">{l.reward}</p>
                <p className="mt-1 text-xs">{l.title}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {p.kameraLaporan && (
        <section className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold">Laporan Kamera Pintar — {p.kameraLaporan.studentName}</h2>
              <p className="text-xs text-muted-foreground">{p.kameraLaporan.dateLabel}</p>
            </div>
            <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold text-primary">
              {p.kameraLaporan.accuracyPercent}% sesuai
            </span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Diperiksa: {p.kameraLaporan.totalChecked} · Dikenali: {p.kameraLaporan.recognizedCount} · Sesuai:{" "}
            {p.kameraLaporan.correctCount} · Perlu diperbaiki: {p.kameraLaporan.needsImprovementCount} · Belum terdeteksi:{" "}
            {p.kameraLaporan.undetectedCount}
          </p>
        </section>
      )}

      <div className="mt-5">
        <BigButton
          variant="soft"
          onClick={() =>
            confirm("Hapus progres belajar gerakan, bacaan, praktik, dan kuis? Progres petualangan tetap tersimpan.") &&
            reset()
          }
        >
          Mulai belajar dari awal
        </BigButton>
      </div>
    </AppShell>
  );
}
