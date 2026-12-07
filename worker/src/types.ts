import type { LobbyTable, RoomView, ServerMessage } from "@20down/shared/protocol";
import type { LobbyDurableObject } from "./do/lobby.js";
import type { TableDurableObject } from "./do/table.js";

export interface Env {
  LOBBY_DO: DurableObjectNamespace<LobbyDurableObject>;
  TABLE_DO: DurableObjectNamespace<TableDurableObject>;
  ALLOWED_ORIGINS: string;
  GEO_BLOCKLIST: string;
}

export interface LobbyConnectionState {
  playerId: string;
  name: string;
  roomId: string | null;
  country: string | null;
}

export interface TableConnectionState extends LobbyConnectionState {
  tableId: string;
}

export interface PublicTableRecord extends LobbyTable {
  /** Quick match only considers public tables. */
  publicTable: boolean;
  /** Internal sort key; not exposed over the wire. */
  createdAt: number;
}

export interface TableCreateInput {
  id: string;
  maxPlayers: 3 | 4;
  hostPlayerId: string;
  hostName: string;
  vsBots: boolean;
  publicTable: boolean;
  turnTimeoutMs: number;
}

export interface TableResult {
  view: RoomView;
  lobby: PublicTableRecord;
}

export interface PublishRoomInput {
  roomId: string;
  /** Personalized views keyed by player id, so hole cards never cross seats. */
  views: Record<string, RoomView>;
  fallback: RoomView;
}

export interface PublishMessageInput {
  roomId: string;
  playerIds?: string[];
  message: ServerMessage;
}

export interface CanLeaveResult {
  ok: boolean;
  reason?: string;
}
