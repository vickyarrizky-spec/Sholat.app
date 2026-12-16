import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CameraPractice } from "./CameraPractice";

vi.mock("@/lib/pose-detector", () => ({
  createPoseDetector: vi.fn(async () => ({ close: vi.fn(), detectForVideo: () => ({ landmarks: [] }) })),
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("camera session privacy, lifecycle, and reporting", () => {
  it("requests live video without microphone or recording and stops tracks on stop and unmount", async () => {
    const stop = vi.fn();
    const track = { stop, onended: null };
    const getUserMedia = vi.fn(async () => ({ getTracks: () => [track], getVideoTracks: () => [track] }));
    Object.defineProperty(window, "isSecureContext", { configurable: true, value: true });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const recorder = vi.fn();
    vi.stubGlobal("MediaRecorder", recorder);

    const { unmount } = render(<CameraPractice />);
    fireEvent.click(screen.getByRole("button", { name: "Mulai Kamera" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Jeda" })).toBeEnabled());
    expect(getUserMedia).toHaveBeenCalledWith({
      audio: false,
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
    });

    fireEvent.click(screen.getByRole("button", { name: "Jeda" }));
    expect(stop).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Lanjutkan" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Jeda" })).toBeEnabled());

    fireEvent.click(screen.getByRole("button", { name: "Matikan Kamera" }));
    expect(stop).toHaveBeenCalledTimes(1);
    expect(recorder).not.toHaveBeenCalled();

    // Restarting after stop works cleanly
    fireEvent.click(screen.getByRole("button", { name: "Mulai Kamera" }));
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledTimes(2));

    // Unmounting releases active stream
    unmount();
    expect(stop).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });

  it("saves final honest assessment report to student progress", async () => {
    render(<CameraPractice />);
    const nameInput = screen.getByLabelText("Nama Siswa:");
    fireEvent.change(nameInput, { target: { value: "Budi" } });
    fireEvent.click(screen.getByRole("button", { name: /Selesaikan Latihan/i }));

    await waitFor(() => expect(screen.getByText(/Latihan Gerakan Sholat Budi/i)).toBeInTheDocument());
    expect(screen.getByText(/0% gerakan sesuai dari 0 gerakan yang berhasil dinilai/i)).toBeInTheDocument();

    const saved = JSON.parse(localStorage.getItem("salat3d-progress") || "{}");
    expect(saved.namaSiswa).toBe("Budi");
    expect(saved.kameraLaporan?.totalChecked).toBe(10);
    expect(saved.kameraLaporan?.undetectedCount).toBe(10);
  });

  it("switches facing mode cleanly while active and falls back on constraint errors", async () => {
    const stop = vi.fn();
    const track = { stop, onended: null };
    const getUserMedia = vi
      .fn()
      .mockResolvedValueOnce({ getTracks: () => [track], getVideoTracks: () => [track] })
      .mockRejectedValueOnce(Object.assign(new Error("overconstrained"), { name: "OverconstrainedError" }))
      .mockResolvedValueOnce({ getTracks: () => [track], getVideoTracks: () => [track] });

    Object.defineProperty(window, "isSecureContext", { configurable: true, value: true });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    render(<CameraPractice />);
    fireEvent.click(screen.getByRole("button", { name: "Mulai Kamera" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Jeda" })).toBeEnabled());

    fireEvent.click(screen.getByRole("button", { name: "Kamera Depan" }));
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledTimes(3));
    expect(stop).toHaveBeenCalledTimes(1);
    expect(getUserMedia).toHaveBeenLastCalledWith({
      audio: false,
      video: { facingMode: { ideal: "environment" } },
    });
  });

  it("shows Chrome/Safari guidance when opened inside WhatsApp/in-app browser without camera API", async () => {
    const originalUa = navigator.userAgent;
    Object.defineProperty(navigator, "userAgent", {
      configurable: true,
      value: "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 WhatsApp/2.24.1",
    });
    Object.defineProperty(window, "isSecureContext", { configurable: true, value: true });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: undefined });

    render(<CameraPractice />);
    expect(screen.getByRole("note")).toHaveTextContent(/Buka di Chrome \/ Safari/i);

    fireEvent.click(screen.getByRole("button", { name: "Mulai Kamera" }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/WhatsApp\/Instagram/i),
    );

    Object.defineProperty(navigator, "userAgent", { configurable: true, value: originalUa });
  });
});