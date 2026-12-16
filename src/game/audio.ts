/** Distinct cheerful procedural music & sound effects per arena powered by Web Audio API. */

export type BeatStyle =
  | "folk-village"
  | "brisk-bridge"
  | "waltz-garden"
  | "kalimba-forest"
  | "royal-palace"
  | "quiz-arena";

type TrackPattern = {
  id: string;
  stepMs: number;
  beatStyle: BeatStyle;
  leadWave: OscillatorType;
  leadCutoffHz?: number;
  defaultVolume: number;
  melody: readonly number[];
  bass: readonly number[];
  harmony: readonly number[];
};

const N = {
  _: 0,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
};

export const ARENA_TRACKS: readonly TrackPattern[] = [
  // 0: Desa Sahabat Sholat — Cheerful Morning Acoustic Folk & Marimba
  {
    id: "village",
    stepMs: 225,
    beatStyle: "folk-village",
    leadWave: "triangle",
    defaultVolume: 0.085,
    melody: [
      N.E5, N.G5, N.A5, N.G5, N.E5, N.C5, N.D5, N.E5,
      N.F5, N.A5, N.G5, N.E5, N.D5, N._, N.G5, N._,
      N.E5, N.G5, N.C6, N.A5, N.G5, N.E5, N.F5, N.G5,
      N.A5, N.G5, N.F5, N.D5, N.C5, N._, N.E5, N._,
    ],
    bass: [
      N.C3, N._, N.G3, N._, N.C3, N._, N.G3, N._,
      N.F3, N._, N.C3, N._, N.G3, N._, N.D3, N._,
      N.A2, N._, N.E3, N._, N.F3, N._, N.C3, N._,
      N.G3, N._, N.D3, N._, N.C3, N._, N.G2, N._,
    ],
    harmony: [
      N.G4, N._, N.E4, N._, N.G4, N._, N.E4, N._,
      N.A4, N._, N.F4, N._, N.G4, N._, N.D4, N._,
      N.E4, N._, N.C5, N._, N.A4, N._, N.F4, N._,
      N.B4, N._, N.G4, N._, N.E4, N._, N.G4, N._,
    ],
  },

  // 1: Jembatan Lima Waktu — Fast Brisk Chiptune Adventure March (soft square + pumping bass)
  {
    id: "bridge",
    stepMs: 185,
    beatStyle: "brisk-bridge",
    leadWave: "square",
    leadCutoffHz: 1850,
    defaultVolume: 0.075,
    melody: [
      N.G4, N.B4, N.D5, N.G5, N.Fs5, N.D5, N.B4, N.D5,
      N.E5, N.G5, N.D5, N.B4, N.A4, N._, N.D5, N._,
      N.G4, N.B4, N.D5, N.G5, N.A5, N.G5, N.Fs5, N.E5,
      N.D5, N.B4, N.A4, N.Fs4, N.G4, N._, N.B4, N._,
    ],
    bass: [
      N.G2, N.G3, N.D3, N.G3, N.G2, N.G3, N.D3, N.G3,
      N.C3, N.C4, N.G3, N.C4, N.D3, N.A3, N.D3, N.A3,
      N.E3, N.B3, N.B2, N.E3, N.C3, N.G3, N.G2, N.D3,
      N.D3, N.A3, N.A2, N.D3, N.G2, N.D3, N.G3, N._,
    ],
    harmony: [
      N.D5, N._, N.B4, N._, N.D5, N._, N.G4, N._,
      N.G4, N._, N.E4, N._, N.Fs4, N._, N.D4, N._,
      N.B4, N._, N.G4, N._, N.E5, N._, N.C5, N._,
      N.A4, N._, N.Fs4, N._, N.B4, N._, N.D5, N._,
    ],
  },

  // 2: Taman Rukun Sholat — Playful 3/4 Waltz Music-Box (24 steps = 4 bars of 3/4 time!)
  {
    id: "garden",
    stepMs: 240,
    beatStyle: "waltz-garden",
    leadWave: "sine",
    defaultVolume: 0.09,
    melody: [
      N.F5, N._, N.A5, N.C5, N._, N.F5,
      N.G5, N.A5, N.G5, N.F5, N._, N._,
      N.D5, N.F5, N.Bb4, N.D5, N._, N.C5,
      N.A4, N._, N.G4, N.F4, N._, N._,
    ],
    bass: [
      N.F2, N._, N._, N._, N._, N._,
      N.C3, N._, N._, N._, N._, N._,
      N.Bb2, N._, N._, N._, N._, N._,
      N.C3, N._, N._, N.F2, N._, N._,
    ],
    harmony: [
      N._, N.A4, N.C5, N._, N.A4, N.C5,
      N._, N.Bb4, N.E4, N._, N.A4, N.C5,
      N._, N.D4, N.F4, N._, N.G4, N.Bb4,
      N._, N.E4, N.G4, N._, N.A4, N._,
    ],
  },

  // 3: Hutan Sunnah — Syncopated Woodland Kalimba & Soft Bongos (D Major Pentatonic)
  {
    id: "forest",
    stepMs: 205,
    beatStyle: "kalimba-forest",
    leadWave: "triangle",
    defaultVolume: 0.085,
    melody: [
      N.A4, N._, N.D5, N.E5, N._, N.Fs5, N.A5, N._,
      N.Fs5, N.E5, N.D5, N._, N.B4, N.D5, N.E5, N._,
      N.Fs5, N._, N.A5, N.B5, N._, N.A5, N.Fs5, N.E5,
      N.D5, N._, N.B4, N.A4, N.D5, N._, N.Fs5, N._,
    ],
    bass: [
      N.D3, N._, N._, N.A2, N._, N._, N.D3, N._,
      N.G2, N._, N._, N.D3, N._, N._, N.A2, N._,
      N.B2, N._, N._, N.Fs4 * 0.5, N._, N._, N.G2, N._,
      N.A2, N._, N._, N.E3, N._, N._, N.D3, N._,
    ],
    harmony: [
      N.Fs4, N._, N.A4, N._, N.D5, N._, N.Fs4, N._,
      N.D5, N._, N.B4, N._, N.E5, N._, N.A4, N._,
      N.D5, N._, N.Fs4, N._, N.B4, N._, N.D5, N._,
      N.E4, N._, N.A4, N._, N.Fs4, N._, N.A4, N._,
    ],
  },

  // 4: Istana Sahabat Sholat — Joyful Royal Fanfare March (Dual harmonized brass-chime feel)
  {
    id: "palace",
    stepMs: 200,
    beatStyle: "royal-palace",
    leadWave: "sawtooth",
    leadCutoffHz: 2200,
    defaultVolume: 0.07,
    melody: [
      N.C5, N.C5, N.E5, N.G5, N.C6, N._, N.G5, N._,
      N.A5, N.G5, N.F5, N.E5, N.D5, N._, N.G5, N._,
      N.E5, N.G5, N.A5, N.B5, N.C6, N._, N.A5, N.G5,
      N.F5, N.A5, N.G5, N.B5, N.C6, N._, N.C6, N._,
    ],
    bass: [
      N.C3, N._, N.G3, N._, N.C3, N._, N.G3, N._,
      N.F3, N._, N.C3, N._, N.G3, N._, N.D3, N._,
      N.A2, N._, N.E3, N._, N.F3, N._, N.C3, N._,
      N.D3, N._, N.G3, N._, N.C3, N.G2, N.C3, N._,
    ],
    harmony: [
      N.E4, N.E4, N.G4, N.B4, N.E5, N._, N.B4, N._,
      N.C5, N.B4, N.A4, N.G4, N.B4, N._, N.D5, N._,
      N.G4, N.B4, N.C5, N.D5, N.E5, N._, N.C5, N.B4,
      N.A4, N.C5, N.B4, N.D5, N.E5, N._, N.E5, N._,
    ],
  },

  // 5: Arena Cerdas Sahabat Sholat — Playful Classroom Quiz Show Groove
  {
    id: "quiz",
    stepMs: 195,
    beatStyle: "quiz-arena",
    leadWave: "triangle",
    defaultVolume: 0.055,
    melody: [
      N.G5, N._, N.E5, N.G5, N.A5, N._, N.G5, N._,
      N.F5, N._, N.D5, N.F5, N.E5, N._, N.C5, N._,
      N.D5, N.E5, N.F5, N.G5, N.A5, N._, N.F5, N._,
      N.G5, N._, N.E5, N.D5, N.C5, N._, N.G4, N._,
    ],
    bass: [
      N.C3, N._, N._, N.G3, N._, N._, N.C3, N._,
      N.F3, N._, N._, N.C3, N._, N._, N.G3, N._,
      N.D3, N._, N._, N.A2, N._, N._, N.F3, N._,
      N.G3, N._, N._, N.D3, N._, N._, N.C3, N._,
    ],
    harmony: [
      N.C5, N._, N._, N._, N.C5, N._, N._, N._,
      N.A4, N._, N._, N._, N.G4, N._, N._, N._,
      N.A4, N._, N._, N._, N.C5, N._, N._, N._,
      N.B4, N._, N._, N._, N.E4, N._, N._, N._,
    ],
  },
];

export class AdventureAudio {
  private context: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private music: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private step = 0;
  private trackIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.context) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.context = new Ctx();
      const limiter = this.context.createDynamicsCompressor();
      limiter.connect(this.context.destination);
      this.music = this.context.createGain();
      this.music.gain.value = 0;
      this.music.connect(limiter);

      const length = Math.floor(this.context.sampleRate * 0.05);
      const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.3));
      }
      this.noiseBuffer = buffer;
    }
    return this.context;
  }

  private scheduleNote(
    freq: number,
    wave: OscillatorType,
    duration: number,
    peakGain: number,
    attack = 0.015,
    cutoffHz?: number,
  ) {
    if (!this.context || !this.music || freq <= 0) return;
    const t0 = this.context.currentTime;
    const osc = this.context.createOscillator();
    const env = this.context.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, t0);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peakGain, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    let filter: BiquadFilterNode | null = null;
    if (cutoffHz) {
      filter = this.context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoffHz, t0);
      osc.connect(filter);
      filter.connect(env);
    } else {
      osc.connect(env);
    }

    env.connect(this.music);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
    osc.onended = () => {
      osc.disconnect();
      filter?.disconnect();
      env.disconnect();
    };
  }

  private scheduleShaker(strong: boolean, freqHz = 4200) {
    if (!this.context || !this.music || !this.noiseBuffer) return;
    const t0 = this.context.currentTime;
    const src = this.context.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.context.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(freqHz, t0);
    const env = this.context.createGain();
    env.gain.setValueAtTime(strong ? 0.14 : 0.07, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.music);
    src.start(t0);
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      env.disconnect();
    };
  }

  private scheduleKick(startHz = 145, endHz = 52, gain = 0.32) {
    if (!this.context || !this.music) return;
    const t0 = this.context.currentTime;
    const osc = this.context.createOscillator();
    const env = this.context.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(startHz, t0);
    osc.frequency.exponentialRampToValueAtTime(endHz, t0 + 0.09);
    env.gain.setValueAtTime(gain, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
    osc.connect(env);
    env.connect(this.music);
    osc.start(t0);
    osc.stop(t0 + 0.13);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
  }

  private scheduleWoodblock(freq = 760) {
    if (!this.context || !this.music) return;
    const t0 = this.context.currentTime;
    const osc = this.context.createOscillator();
    const env = this.context.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t0 + 0.045);
    env.gain.setValueAtTime(0.16, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.055);
    osc.connect(env);
    env.connect(this.music);
    osc.start(t0);
    osc.stop(t0 + 0.06);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
  }

  private triggerBeatPercussion(style: BeatStyle, idx: number) {
    switch (style) {
      case "folk-village":
        if (idx % 4 === 0) this.scheduleKick(135, 55, 0.28);
        if (idx % 4 === 2) this.scheduleWoodblock(680);
        if (idx % 2 === 1) this.scheduleShaker(false, 4600);
        break;
      case "brisk-bridge":
        if (idx % 4 === 0) this.scheduleKick(165, 50, 0.34);
        if (idx % 4 === 2) this.scheduleShaker(true, 3200);
        if (idx % 2 === 1) this.scheduleShaker(false, 6000);
        break;
      case "waltz-garden":
        // 3/4 waltz meter: kick on beat 1 (step % 6 === 0), light chime brush on beats 2 & 3
        if (idx % 6 === 0) this.scheduleKick(125, 60, 0.24);
        if (idx % 6 === 2 || idx % 6 === 4) this.scheduleShaker(false, 5200);
        break;
      case "kalimba-forest":
        // Syncopated woodland bongos
        if (idx % 8 === 0 || idx % 8 === 3 || idx % 8 === 6) {
          this.scheduleKick(idx % 8 === 0 ? 185 : 230, 115, 0.25);
        }
        if (idx % 4 === 2) this.scheduleWoodblock(840);
        break;
      case "royal-palace":
        // Heroic march double beat
        if (idx % 4 === 0 || idx % 8 === 2) this.scheduleKick(155, 48, 0.34);
        if (idx % 4 === 2) this.scheduleShaker(true, 2600);
        if (idx % 8 === 7) this.scheduleShaker(true, 3800);
        break;
      case "quiz-arena":
        // Crisp game-show tick + gentle pulse
        if (idx % 4 === 0) this.scheduleKick(140, 58, 0.22);
        if (idx % 2 === 0) this.scheduleWoodblock(idx % 4 === 2 ? 920 : 720);
        if (idx % 2 === 1) this.scheduleShaker(false, 5600);
        break;
    }
  }

  private tickStep() {
    if (!this.enabled || document.hidden || !this.context || !this.music) return;
    const track = ARENA_TRACKS[this.trackIndex] ?? ARENA_TRACKS[0]!;
    const idx = this.step % track.melody.length;

    const lead = track.melody[idx] ?? 0;
    const bass = track.bass[idx] ?? 0;
    const harm = track.harmony[idx] ?? 0;

    if (lead > 0) {
      const leadGain = track.leadWave === "square" || track.leadWave === "sawtooth" ? 0.24 : 0.42;
      this.scheduleNote(lead, track.leadWave, 0.24, leadGain, 0.012, track.leadCutoffHz);
      if (track.beatStyle === "waltz-garden" || track.beatStyle === "kalimba-forest") {
        this.scheduleNote(lead * 2, "sine", 0.16, 0.11, 0.008);
      }
    }

    if (bass > 0) {
      this.scheduleNote(bass, "triangle", 0.26, 0.34, 0.014);
    }

    if (harm > 0) {
      const harmGain = track.beatStyle === "royal-palace" ? 0.22 : 0.15;
      this.scheduleNote(harm, "sine", 0.32, harmGain, 0.02);
    }

    this.triggerBeatPercussion(track.beatStyle, idx);
    this.step++;
  }

  private restartLoop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    const track = ARENA_TRACKS[this.trackIndex] ?? ARENA_TRACKS[0]!;
    this.timer = setInterval(() => this.tickStep(), track.stepMs);
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  start(enabled: boolean, trackIndex?: number) {
    this.enabled = enabled;
    if (typeof trackIndex === "number") {
      const clamped = Math.max(0, Math.min(ARENA_TRACKS.length - 1, trackIndex));
      if (clamped !== this.trackIndex) {
        this.trackIndex = clamped;
        this.step = 0;
        if (this.timer) this.restartLoop();
      }
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const track = ARENA_TRACKS[this.trackIndex] ?? ARENA_TRACKS[0]!;
    this.music?.gain.setTargetAtTime(enabled ? track.defaultVolume : 0, ctx.currentTime, 0.12);
    if (enabled) void ctx.resume().catch(() => undefined);

    if (!this.timer) {
      this.restartLoop();
    }
  }

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = "triangle",
    gainPeak = 0.14,
  ) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    void ctx.resume().catch(() => undefined);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = ctx.currentTime + startOffset;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  /** Joyful celebratory chime for right answers & level clears. */
  celebrate() {
    this.playTone(523.25, 0, 0.18, "triangle", 0.16);
    this.playTone(659.25, 0.09, 0.2, "triangle", 0.16);
    this.playTone(783.99, 0.18, 0.22, "triangle", 0.18);
    this.playTone(1046.5, 0.28, 0.38, "sine", 0.18);
  }

  /** Soft coin chime. */
  coin() {
    this.playTone(880, 0, 0.12, "sine", 0.14);
    this.playTone(1174.66, 0.08, 0.22, "sine", 0.15);
  }

  /** Gentle encouraging tone when an answer needs retry. */
  wrong() {
    this.playTone(349.23, 0, 0.16, "sine", 0.11);
    this.playTone(293.66, 0.13, 0.24, "sine", 0.11);
  }

  dispose() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.noiseBuffer = null;
    void this.context?.close().catch(() => undefined);
    this.context = null;
  }
}