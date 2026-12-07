import { GAMES, ZwanzigGame, commitSeed } from "@20down/shared";
import type { Suit } from "@20down/shared";
import type {
  ClientMessage,
  LobbyTable,
  RoomState,
  RoomView,
  RoundSummary,
  ServerMessage,
} from "@20down/shared/protocol";
import { loadName } from "./compliance";

interface PlayerRecord {
  playerId: string;
  name: string;
  seat: number;
  isBot: boolean;
  ready: boolean;
  connected: boolean;
  active: boolean;
  done: boolean;
}

interface TableRecord {
  lobby: LobbyTable & { publicTable: boolean; createdAt: number };
  phase: RoomView["phase"];
  round: number;
  state: RoomState;
  hostSeat: number;
  dealerSeat: number;
  players: PlayerRecord[];
  game: ZwanzigGame | null;
  seed: string | null;
  seedCommitment: string | null;
  lastRound: RoundSummary | null;
  winnerSeat: number | null;
  notice: string | null;
}

const BOT_NAMES = ["Mara", "Jonas", "Ilse", "Fritz", "Greta", "Otto"];

type Listener = (event: { data: string }) => void;

export class MockSocket {
  readyState = 0;
  private listeners = new Map<string, Set<Listener>>();
  private worker = new MockWorkerClient((message) => this.dispatch("message", message));

  addEventListener(type: string, listener: Listener): void {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(listener);
  }
  removeEventListener(type: string, listener: Listener): void {
    this.listeners.get(type)?.delete(listener);
  }
  private dispatch(type: string, message?: ServerMessage): void {
    const event = { data: message ? JSON.stringify(message) : "" } as { data: string };
    if (type === "open") this.readyState = 1;
    if (type === "close") this.readyState = 3;
    for (const listener of this.listeners.get(type) ?? []) listener(event);
  }
  send(raw: string): void { this.worker.send(raw); }
  close(): void {
    this.dispatch("close");
    this.worker.close();
  }
  // used by provider for mock mode
  triggerOpen(): void {
    this.dispatch("open");
    this.worker.welcome();
  }
}

export class MockWorkerClient {
  private playerId = `mock-${Math.random().toString(36).slice(2, 10)}`;
  private name = "Guest";
  private tables = new Map<string, TableRecord>();
  private currentTableId: string | null = null;
  private tickTimer: ReturnType<typeof setTimeout> | null = null;
  private emitOut: (message: ServerMessage) => void;

  constructor(emitOut: (message: ServerMessage) => void) {
    this.emitOut = emitOut;
    this.seedTables();
  }

  welcome(): void {
    this.emit({
      type: "welcome",
      playerId: this.playerId,
      name: this.name,
      serverTime: Date.now(),
    });
    this.emitLobby();
  }

  send(raw: string): void {
    let message: ClientMessage;
    try {
      message = JSON.parse(raw) as ClientMessage;
    } catch {
      return;
    }

    switch (message.type) {
      case "hello":
        if (message.name) this.name = cleanName(message.name);
        if (message.roomId) this.currentTableId = message.roomId;
        this.emit({ type: "welcome", playerId: this.playerId, name: this.name, serverTime: Date.now() });
        this.emitLobby();
        if (this.currentTableId) {
          const table = this.tables.get(this.currentTableId);
          if (table) this.emitRoom(table);
        }
        return;
      case "lobby":
        this.emitLobby();
        return;
      case "create":
        this.create(message);
        return;
      case "quickMatch":
        this.quickMatch(message);
        return;
      case "join":
        this.join(message.tableId, message.name);
        return;
      case "leave":
        this.leave();
        return;
      case "ready":
        this.ready(message.ready);
        return;
      case "start":
        this.start();
        return;
      case "trump":
      case "exchange":
      case "announce":
      case "playCard":
      case "nextDeal":
        this.act(message);
        return;
      case "chat":
        this.chat(message.text);
        return;
      case "ping":
        this.emit({ type: "pong", serverTime: Date.now() });
        return;
      default:
        return;
    }
  }

  close(): void {
    if (this.tickTimer) clearTimeout(this.tickTimer);
  }

  private seedTables(): void {
    this.addDemoTable("T-FREE-3", 3, "Mara");
    this.addDemoTable("T-FREE-4", 4, "Jonas");
  }

  private addDemoTable(id: string, maxPlayers: number, hostName: string): void {
    const view = makeTable(id, maxPlayers, hostName, 1);
    this.tables.set(id, view);
  }

  private create(message: Extract<ClientMessage, { type: "create" }>): void {
    if (message.name) this.name = cleanName(message.name);
    const maxPlayers = message.maxPlayers === 4 ? 4 : 3;
    const id = `T-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const table = makeTable(id, maxPlayers, this.name || loadName(), 0);
    table.players[0] = {
      playerId: this.playerId,
      name: this.name || "Guest",
      seat: 0,
      isBot: false,
      ready: false,
      connected: true,
      active: true,
      done: false,
    };
    if (message.vsBots !== false) fillBots(table);
    this.tables.set(id, table);
    this.currentTableId = id;
    this.emitLobby();
    this.emitRoom(table);
    if (everyoneReady(table)) this.start();
  }

  private quickMatch(message: Extract<ClientMessage, { type: "quickMatch" }>): void {
    if (message.name) this.name = cleanName(message.name);
    const maxPlayers = message.maxPlayers === 4 ? 4 : 3;
    const table = [...this.tables.values()].find(
      (entry) => entry.state === "waiting" && entry.players.length < entry.lobby.maxPlayers && entry.lobby.maxPlayers === maxPlayers,
    );
    if (table) {
      this.join(table.lobby.id, this.name);
      return;
    }
    this.create({ type: "create", game: "zwanzig-ab", maxPlayers, vsBots: true, name: this.name });
  }

  private join(tableId: string, name?: string): void {
    if (name) this.name = cleanName(name);
    const table = this.tables.get(tableId);
    if (!table) return this.emit({ type: "error", message: "Table not found." });
    const existing = table.players.find((p) => p.playerId === this.playerId);
    if (!existing) {
      if (table.state !== "waiting" || table.players.length >= table.lobby.maxPlayers) {
        return this.emit({ type: "error", message: "That table is not open." });
      }
      table.players.push({
        playerId: this.playerId,
        name: this.name || "Guest",
        seat: table.players.length,
        isBot: false,
        ready: false,
        connected: true,
        active: true,
        done: false,
      });
    } else {
      existing.connected = true;
      existing.name = this.name;
    }
    this.currentTableId = tableId;
    table.lobby.seats = table.players.length;
    this.emitLobby();
    this.emitRoom(table);
  }

  private leave(): void {
    if (!this.currentTableId) return;
    const table = this.tables.get(this.currentTableId);
    if (table) {
      if (table.state === "waiting") {
        table.players = table.players.filter((p) => p.playerId !== this.playerId);
        if (table.players.length === 0) this.tables.delete(table.lobby.id);
        else table.lobby.seats = table.players.length;
      } else {
        const seat = table.players.find((p) => p.playerId === this.playerId);
        if (seat) seat.connected = false;
      }
    }
    this.currentTableId = null;
    this.emit({ type: "left" });
    this.emitLobby();
    if (table) this.emitRoom(table);
  }

  private ready(ready: boolean): void {
    const table = this.current();
    if (!table) return;
    const seat = table.players.find((p) => p.playerId === this.playerId);
    if (!seat) return;
    seat.ready = ready;
    this.emitRoom(table);
    if (everyoneReady(table)) this.start();
  }

  private start(): void {
    const table = this.current();
    if (!table || table.state !== "waiting") return;
    if (table.players.length < table.lobby.minPlayers) return;
    const seed = randomHex(32);
    table.seed = seed;
    table.seedCommitment = commitSeed(seed);
    table.game = new ZwanzigGame({ seed, playerCount: table.players.length, dealerSeat: table.dealerSeat });
    table.game.startDeal();
    table.state = "in-progress";
    table.phase = toRoomPhase(table.game.phase);
    table.round = table.game.dealNumber;
    table.notice = "The deal is underway.";
    this.emitLobby();
    this.emitRoom(table);
    this.scheduleBot();
  }

  private act(message: ClientMessage): void {
    const table = this.current();
    if (!table?.game) return;
    const seat = table.players.find((p) => p.playerId === this.playerId);
    if (!seat) return;
    try {
      switch (message.type) {
        case "trump":
          table.game.chooseTrump(seat.seat, message.suit as Suit);
          break;
        case "exchange":
          table.game.exchange(seat.seat, message.cards);
          break;
        case "announce":
          table.game.announce(seat.seat, message.play);
          break;
        case "playCard":
          table.game.playCard(seat.seat, message.card);
          break;
        case "nextDeal":
          table.game.nextDeal();
          break;
        default:
          return;
      }
      this.afterAction(table);
    } catch (cause) {
      this.emit({ type: "error", message: cause instanceof Error ? cause.message : "Action failed." });
    }
  }

  private afterAction(table: TableRecord): void {
    if (!table.game) return;
    table.phase = toRoomPhase(table.game.phase);
    table.round = table.game.dealNumber;
    if (table.game.winner !== null) {
      this.finalize(table);
      return;
    }
    this.emitRoom(table);
    this.scheduleBot();
  }

  private finalize(table: TableRecord): void {
    const game = table.game!;
    const winner = game.winner ?? 0;
    table.state = "resolved";
    table.phase = "resolved";
    table.winnerSeat = winner;
    table.lastRound = {
      round: game.dealNumber,
      rows: game.scores.map((score, seat) => ({
        seat,
        name: table.players[seat]?.name ?? `Seat ${seat + 1}`,
        score,
        ranking: [score],
        detail: `${game.tricksWon[seat] ?? 0} tricks won · started at 20`,
        winner: seat === winner,
      })),
      tie: false,
      winners: [winner],
      carryOver: false,
      seedCommitment: table.seedCommitment,
      seed: table.seed,
    };
    table.notice = `${table.players[winner]?.name ?? "A player"} reached zero first and wins the game.`;
    this.emitLobby();
    this.emitRoom(table);
  }

  private scheduleBot(): void {
    if (this.tickTimer) clearTimeout(this.tickTimer);
    this.tickTimer = setTimeout(() => this.botStep(), 450);
  }

  private botStep(): void {
    const table = this.current();
    if (!table?.game) return;
    const actor = table.game.currentActor();
    if (actor === null) return;
    const seat = table.players[actor];
    if (!seat?.isBot) return;
    table.game.applyAutoAction(actor);
    this.afterAction(table);
  }

  private chat(text: string): void {
    const table = this.current();
    if (!table) return;
    const seat = table.players.find((p) => p.playerId === this.playerId);
    const clean = text.trim().slice(0, 200);
    if (!seat || !clean) return;
    this.emit({ type: "chat", seat: seat.seat, name: seat.name, text: clean, at: Date.now() });
  }

  private current(): TableRecord | null {
    return this.currentTableId ? this.tables.get(this.currentTableId) ?? null : null;
  }

  private emit(message: ServerMessage): void {
    this.emitOut(message);
  }

  private emitLobby(): void {
    const tables = [...this.tables.values()]
      .map((table) => table.lobby)
      .sort((a, b) => b.createdAt - a.createdAt)
      .map(({ publicTable: _p, createdAt: _c, ...table }) => table);
    this.emit({ type: "lobby", tables });
  }

  private emitRoom(table: TableRecord): void {
    this.emit({ type: "room", room: toRoomView(table, this.playerId) });
  }
}

function makeTable(id: string, maxPlayers: number, hostName: string, botCount: number): TableRecord {
  const now = Date.now();
  const table: TableRecord = {
    lobby: {
      id,
      game: "zwanzig-ab",
      gameName: GAMES["zwanzig-ab"].name,
      seats: 0,
      maxPlayers,
      minPlayers: GAMES["zwanzig-ab"].minPlayers,
      state: "waiting",
      hostName,
      publicTable: true,
      createdAt: now,
    },
    phase: "lobby",
    round: 1,
    state: "waiting",
    hostSeat: 0,
    dealerSeat: 0,
    players: [],
    game: null,
    seed: null,
    seedCommitment: null,
    lastRound: null,
    winnerSeat: null,
    notice: null,
  };
  for (let i = 0; i < botCount; i += 1) {
    table.players.push({
      playerId: `bot:${id}:${i}`,
      name: BOT_NAMES[i] ?? `Bot ${i + 1}`,
      seat: i,
      isBot: true,
      ready: true,
      connected: true,
      active: true,
      done: false,
    });
  }
  table.lobby.seats = table.players.length;
  return table;
}

function fillBots(table: TableRecord): void {
  const used = new Set(table.players.map((p) => p.name));
  for (let i = table.players.length; i < table.lobby.maxPlayers; i += 1) {
    const name = BOT_NAMES.find((candidate) => !used.has(candidate)) ?? `Bot ${i + 1}`;
    used.add(name);
    table.players.push({
      playerId: `bot:${table.lobby.id}:${i}`,
      name,
      seat: i,
      isBot: true,
      ready: true,
      connected: true,
      active: true,
      done: false,
    });
  }
  table.lobby.seats = table.players.length;
}

function everyoneReady(table: TableRecord): boolean {
  return table.players.length >= table.lobby.minPlayers && table.players.every((p) => p.ready || p.isBot);
}

function toRoomView(table: TableRecord, playerId: string): RoomView {
  const you = table.players.find((p) => p.playerId === playerId) ?? null;
  const game = table.game;
  const spectator = game?.spectatorView();
  const zwanzig = game ? (you ? game.viewFor(you.seat) : ({ ...spectator, hand: [], legalCards: [] } as any)) : null;
  return {
    id: table.lobby.id,
    game: "zwanzig-ab",
    gameName: table.lobby.gameName,
    state: table.state,
    phase: game ? toRoomPhase(game.phase) : table.phase,
    round: game?.dealNumber ?? table.round,
    minPlayers: table.lobby.minPlayers,
    maxPlayers: table.lobby.maxPlayers,
    seats: table.players.map((p) => ({
      seat: p.seat,
      name: p.name,
      connected: p.connected,
      ready: p.ready,
      isBot: p.isBot,
      active: p.active,
      done: p.done,
    })),
    hostSeat: table.hostSeat,
    yourSeat: you?.seat ?? null,
    currentSeat: game?.currentActor() ?? null,
    turnDeadline: null,
    serverTime: Date.now(),
    seedCommitment: table.seedCommitment,
    revealedSeed: table.state === "resolved" ? table.seed : null,
    zwanzig,
    lastRound: table.lastRound,
    winnerSeat: table.winnerSeat,
    verifyUrl: table.seedCommitment ? `/api/verify?room=${table.lobby.id}&round=${table.round}` : null,
    notice: table.notice,
    turnTimeoutMs: 60_000,
  };
}

function randomHex(bytes: number): string {
  const out = new Uint8Array(bytes);
  crypto.getRandomValues(out);
  return Array.from(out, (b) => b.toString(16).padStart(2, "0")).join("");
}

function cleanName(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 24) || "Guest";
}


function toRoomPhase(phase: string): RoomView["phase"] {
  switch (phase) {
    case "lobby": return "lobby";
    case "trump": return "trump";
    case "exchange": return "exchange";
    case "play": return "play";
    case "deal-scored": return "scored";
    case "game-over": return "resolved";
    default: return "lobby";
  }
}
