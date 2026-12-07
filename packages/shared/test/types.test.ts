import { describe, expect, it } from "vitest";
import { GAMES, GAME_IDS, isGameId, seatsFor } from "../src/types.js";

describe("game catalogue", () => {
  it("exposes only 20 Down", () => {
    expect(GAME_IDS).toEqual(["zwanzig-ab"]);
    expect(Object.keys(GAMES)).toEqual(["zwanzig-ab"]);
    expect(GAMES["zwanzig-ab"].name).toBe("20 Down");
  });

  it("allows only three- and four-player tables", () => {
    expect(seatsFor("zwanzig-ab")).toEqual({ min: 3, max: 4 });
  });

  it("validates game ids", () => {
    expect(isGameId("zwanzig-ab")).toBe(true);
    expect(isGameId("poker")).toBe(false);
    expect(isGameId(null)).toBe(false);
    expect(isGameId(3)).toBe(false);
  });
});
