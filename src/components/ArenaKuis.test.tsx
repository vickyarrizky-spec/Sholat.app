import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArenaKuis } from "./ArenaKuis";
import { ARENA_STORE_KEY } from "@/lib/arena-kuis-engine";

vi.mock("@/game/scene/AdventureChildCharacter", () => ({
  CharacterShowcaseCanvas: ({ avatar }: { avatar: string }) => (
    <div data-testid="showcase-3d">Karakter Sahabat Sholat ({avatar})</div>
  ),
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("ArenaKuis UI — Arena Cerdas Sahabat Sholat (Tanpa Daftar Nama Siswa)", () => {
  it(
    "shows lobby without student names, configures settings, runs projector mode, and saves session summary",
    () => {
      render(<ArenaKuis />);

      // 1. Halaman Utama
      expect(screen.getByRole("heading", { level: 2, name: /ARENA CERDAS SAHABAT SHOLAT/i })).toBeInTheDocument();
      expect(screen.getByText(/Mode: Siswa Bergantian Maju ke Depan/i)).toBeInTheDocument();
      expect(screen.queryByText(/Ahmad Fauzan/i)).not.toBeInTheDocument();

      // 2. Pengaturan Kuis (tanpa daftar nama siswa)
      fireEvent.click(screen.getByRole("button", { name: /PENGATURAN KUIS/i }));
      expect(screen.getByRole("heading", { name: /Pengaturan Kuis Mengajar/i })).toBeInTheDocument();
      expect(screen.queryByText(/Daftar 28 Siswa/i)).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: /Simpan & Mulai Kuis/i }));

      // 3. Mode Proyektor Soal 1 (A. Cocokkan Gambar Gerakan -> jawaban benar "Rukuk")
      expect(screen.getByText(/Giliran Soal 1 \//i)).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: /B\.Rukuk|Rukuk/i }));
      expect(screen.getByText(/Hebat! Jawaban sudah tepat\./i)).toBeInTheDocument();

      // Uji kontrol guru proyektor
      fireEvent.click(screen.getByRole("button", { name: /Pembahasan/i }));
      expect(screen.getByText(/Pembahasan Materi/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Kunci Jawaban/i }));
      expect(screen.getByRole("button", { name: /Buka Kunci/i })).toBeInTheDocument();

      // Akhiri sesi dan simpan hasil
      fireEvent.click(screen.getByRole("button", { name: /Akhiri Sesi/i }));

      // 4. Papan Hasil Sesi Mengajar (tanpa tabel nama siswa)
      expect(screen.getByText(/Hasil Sesi Kuis — Arena Cerdas Sahabat Sholat/i)).toBeInTheDocument();
      expect(screen.getByText(/1 Benar/i)).toBeInTheDocument();
      expect(screen.queryByText(/Ahmad Fauzan/i)).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Cetak Hasil/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Ekspor CSV/i })).toBeInTheDocument();

      const saved = JSON.parse(localStorage.getItem(ARENA_STORE_KEY) || "{}");
      expect(saved.sessions).toHaveLength(1);
      expect(saved.sessions[0].summary.correctCount).toBe(1);
    },
    15000,
  );
});
