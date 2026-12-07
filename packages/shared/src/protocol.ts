/**
 * Realtime protocol shared by the Worker and the browser client.
 *
 * Every message is plain JSON. The server is authoritative for all game state;
 * the client only ever sends intents.
 */

import type { Suit, ZwanzigView } from "./games/zwanzig.js";
import type { GameId } from "./types.js";

export type RoomState = "waiting" | "starting" | "in-progress" | "resolved" | "voided";

export type RoomPhase =
  | "lobby"
  | "countdown"
  | "trump"
  | "exchange"
  | "play"
  | "scored"
  | "resolved"
  | "voided";

export interface SeatPublic {
  seat: number;
  name: string;
  connected: boolean;
  ready: boolean;
  isBot: boolean;
  active: boolean;
  /** Set once the seat has finished its turn in the current round. */
  done: boolean;
}

export interface RoundResultRow {
  seat: number;
  name: string;
  score: number;
  ranking: number[];
  detail: string;
  winner: boolean;
}

export interface RoundSummary {
  round: number;
  rows: RoundResultRow[];
  tie: boolean;
  winners: number[];
  carryOver: boolean;
  seedCommitment?: string | null;
  /** Published only after the round is over. */
  seed?: string | null;
}

export interface RoomView {
  id: string;
  game: GameId;
  gameName: string;
  state: RoomState;
  phase: RoomPhase;
  round: number;
  minPlayers: number;
  maxPlayers: number;
  seats: SeatPublic[];
  hostSeat: number;
  yourSeat: number | null;
  currentSeat: number | null;
  turnDeadline: number | null;
  serverTime: number;
  seedCommitment: string | null;
  revealedSeed: string | null;
  zwanzig: ZwanzigView | null;
  lastRound: RoundSummary | null;
  winnerSeat: number | null;
  verifyUrl: string | null;
  notice: string | null;
  turnTimeoutMs: number;
}

export interface LobbyTable {
  id: string;
  game: GameId;
  gameName: string;
  seats: number;
  maxPlayers: number;
  minPlayers: number;
  state: RoomState;
  hostName: string;
}

/* ------------------------------------------------------------------ */
/* Client -> server                                                    */
/* ------------------------------------------------------------------ */

export type ClientMessage =
  | {
      type: "hello";
      playerId?: string;
      name?: string;
      /** The table the browser is currently viewing, if any. */
      roomId?: string;
    }
  | { type: "lobby" }
  | {
      type: "create";
      game: GameId;
      name?: string;
      vsBots?: boolean;
      maxPlayers?: number;
    }
  | { type: "join"; tableId: string; name?: string }
  | {
      type: "quickMatch";
      maxPlayers?: number;
      name?: string;
    }
  | { type: "leave" }
  | { type: "ready"; ready: boolean }
  | { type: "start" }
  | { type: "trump"; suit: Suit }
  | { type: "exchange"; cards: string[] }
  | { type: "announce"; play: boolean }
  | { type: "playCard"; card: string }
  | { type: "nextDeal" }
  | { type: "rematch" }
  | { type: "chat"; text: string }
  | { type: "ping" };

/* ------------------------------------------------------------------ */
/* Server -> client                                                    */
/* ------------------------------------------------------------------ */

export type ServerMessage =
  | { type: "welcome"; playerId: string; name: string; serverTime: number }
  | { type: "lobby"; tables: LobbyTable[] }
  | { type: "room"; room: RoomView }
  | { type: "left" }
  | { type: "error"; message: string }
  | { type: "notice"; message: string }
  | { type: "chat"; seat: number; name: string; text: string; at: number }
  | { type: "pong"; serverTime: number };

/** Type guard for messages arriving over the wire. */
export function isClientMessage(value: unknown): value is ClientMessage {
  if (!value || typeof value !== "object") return false;
  const type = (value as { type?: unknown }).type;
  return typeof type === "string" && CLIENT_MESSAGE_TYPES.has(type as ClientMessage["type"]);
}

const CLIENT_MESSAGE_TYPES = new Set<ClientMessage["type"]>([
  "hello",
  "lobby",
  "create",
  "join",
  "quickMatch",
  "leave",
  "ready",
  "start",
  "trump",
  "exchange",
  "announce",
  "playCard",
  "nextDeal",
  "rematch",
  "chat",
  "ping",
]);

export const WS_PATH = "/ws";
export const LOBBY_PATH = "/api/lobby";
export const HEALTH_PATH = "/health";
