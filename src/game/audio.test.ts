import { describe, expect, it } from "vitest";
import { ARENA_TRACKS } from "./audio";

describe("AdventureAudio per-arena music tracks", () => {
  it("provides 6 distinct tracks with unique beat styles, tempos, and melodies across all arenas", () => {
    expect(ARENA_TRACKS).toHaveLength(6);

    const ids = new Set(ARENA_TRACKS.map((t) => t.id));
    const styles = new Set(ARENA_TRACKS.map((t) => t.beatStyle));
    const tempos = new Set(ARENA_TRACKS.map((t) => t.stepMs));
    const melodies = new Set(ARENA_TRACKS.map((t) => t.melody.join(",")));

    expect(ids).toEqual(new Set(["village", "bridge", "garden", "forest", "palace", "quiz"]));
    expect(styles.size).toBe(6);
    expect(tempos.size).toBe(6);
    expect(melodies.size).toBe(6);
  });
});
