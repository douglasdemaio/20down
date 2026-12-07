/**
 * Shared domain types and protocol constants.
 *
 * This package is intentionally dependency-light (only @noble/hashes) so it can
 * run unchanged in the browser (free-play simulation + verification) and in the
 * Node realtime server (authoritative game state).
 */

export type GameId = "zwanzig-ab";

export type PlayMode = "free" | "wager";

export interface GameMeta {
  id: GameId;
  name: string;
  shortName: string;
  blurb: string;
  minPlayers: number;
  maxPlayers: number;
  /** The authoritative server advances play one card action at a time. */
  unit: "action";
  rulesPath: string;
}

export const GAMES: Record<GameId, GameMeta> = {
  "zwanzig-ab": {
    id: "zwanzig-ab",
    name: "20 Down",
    shortName: "20 Down",
    blurb: "German trick-taking: start at 20 points and trick your way down to zero.",
    minPlayers: 3,
    maxPlayers: 4,
    unit: "action",
    rulesPath: "/rules/20-down",
  },
};

export const GAME_IDS = Object.keys(GAMES) as GameId[];

export function isGameId(value: unknown): value is GameId {
  return typeof value === "string" && value in GAMES;
}

export function seatsFor(game: GameId): { min: number; max: number } {
  const meta = GAMES[game];
  return { min: meta.minPlayers, max: meta.maxPlayers };
}

/* ------------------------------------------------------------------ */
/* Display helpers                                                     */
/* ------------------------------------------------------------------ */

export function formatScore(value: number): string {
  return String(value);
}
/* ------------------------------------------------------------------ */
/* Results                                                             */
/* ------------------------------------------------------------------ */

/** A single player's submitted result for one round. */
export interface PlayerResult {
  seat: number;
  /** Game-specific primary score, for display and as the default ranking. */
  score: number;
  /** Full lexicographic ranking, higher is better. Defaults to [score]. */
  ranking?: number[];
  /** Extra display metadata (hand summary, trick log...). Never trusted by the program. */
  detail?: string;
}


export type VerifyLink = {
  label: string;
  href: string;
};
