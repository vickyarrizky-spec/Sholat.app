import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RealmGame } from "./RealmGame";
import { PETUALANGAN_BANK, PETUALANGAN_KEY } from "./sim/petualangan";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("RealmGame UI — Negeri Petualangan Sahabat Sholat", () => {
  it("shows 5-region map, launches Gerbang Level 1, plays 10-question mission, saves score/history, and transitions to Level 2", async () => {
    render(<RealmGame />);

    expect(screen.getByRole("heading", { level: 1, name: "Negeri Petualangan Sahabat Sholat" })).toBeInTheDocument();
    expect(screen.getByText(/1\. Desa Sahabat Sholat/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Jembatan Lima Waktu/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Taman Rukun Sholat/i)).toBeInTheDocument();
    expect(screen.getByText(/4\. Hutan Sunnah/i)).toBeInTheDocument();
    expect(screen.getByText(/5\. Istana Sahabat Sholat/i)).toBeInTheDocument();

    // Update student name
    const nameInput = screen.getByPlaceholderText("Tulis namamu di sini...");
    fireEvent.change(nameInput, { target: { value: "Zayd" } });

    // Start adventure -> enters 3D world to walk/explore first before opening Gerbang Level 1
    fireEvent.click(screen.getByRole("button", { name: /Mulai Petualangan/i }));
    expect(await screen.findByText(/Susuri jalan desa yang cerah menuju halaman masjid untuk memulai misi!/i)).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Open gate mission from HUD (simulating arriving at Pos Misi / Gerbang)
    fireEvent.click(screen.getByRole("button", { name: /Gerbang Level · Mulai Misi/i }));
    expect(await screen.findByText("Gerbang Level 1: Desa Sahabat Sholat")).toBeInTheDocument();

    // Start 10-question mission
    fireEvent.click(screen.getByRole("button", { name: /Mulai Misi \(10 Soal\)/i }));
    expect(await screen.findByText("Soal 1 / 10")).toBeInTheDocument();

    // Play through all 10 questions by matching prompt against bank
    for (let qIdx = 0; qIdx < 10; qIdx++) {
      expect(screen.getByText(`Soal ${qIdx + 1} / 10`)).toBeInTheDocument();
      const dialog = screen.getByRole("dialog");
      const heading = within(dialog).getByRole("heading", { level: 2 }).textContent ?? "";
      const challenge = PETUALANGAN_BANK.find((item) => item.prompt === heading);
      expect(challenge).toBeDefined();

      if (challenge!.type === "order") {
        for (const item of challenge!.items!) {
          fireEvent.click(screen.getByRole("button", { name: item }));
        }
        fireEvent.click(screen.getByRole("button", { name: /Periksa Urutan/i }));
      } else {
        const rightText = challenge!.options![challenge!.answer!]!;
        fireEvent.click(screen.getByRole("button", { name: new RegExp(rightText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }));
      }

      expect(await screen.findByText(/\+10 Koin Bintang!/i)).toBeInTheDocument();
      fireEvent.click(
        screen.getByRole("button", {
          name: qIdx < 9 ? /Soal Berikutnya/i : /Selesaikan Level!/i,
        }),
      );
    }

    // Level 1 completion summary
    expect(await screen.findByText("LEVEL 1 SELESAI!")).toBeInTheDocument();
    expect(screen.getByText("+100")).toBeInTheDocument();

    const savedRaw = localStorage.getItem(PETUALANGAN_KEY);
    expect(savedRaw).toBeTruthy();
    const saved = JSON.parse(savedRaw!);
    expect(saved.studentName).toBe("Zayd");
    expect(saved.coins).toBe(100);
    expect(saved.completedLevels).toEqual([0]);
    expect(saved.history).toHaveLength(1);
    expect(saved.history[0].finalScore).toBe(100);

    // Transition to Level 2: Jembatan Lima Waktu
    fireEvent.click(screen.getByRole("button", { name: /Lanjut ke Jembatan Lima Waktu/i }));
    expect(await screen.findByText(/Seberangi Jembatan Lima Waktu yang memiliki 5 gerbang waktu sholat!/i)).toBeInTheDocument();
  });
});
