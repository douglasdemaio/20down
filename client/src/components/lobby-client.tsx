import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  Check,
  Copy,
  Crown,
  RefreshCw,
  Search,
  Spade,
  Users,
} from "lucide-react";
import { GAMES } from "@20down/shared";
import { useGameSocket } from "@/components/game-socket-provider";
import { CardBack, PlayingCard } from "@/components/ui/playing-card";

const GAME = GAMES["zwanzig-ab"];

export function LobbyClient() {
  const navigate = useNavigate();
  const {
    status,
    lobby,
    room,
    name,
    setName,
    createTable,
    quickMatch,
    joinTable,
    refreshLobby,
    error,
  } = useGameSocket();

  const [draftName, setDraftName] = useState(name);
  const [botSeats, setBotSeats] = useState<3 | 4>(3);
  const [humanSeats, setHumanSeats] = useState<3 | 4>(4);
  const [joining, setJoining] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const pendingRef = useRef(false);

  useEffect(() => setDraftName(name), [name]);

  useEffect(() => {
    if (!room || !pendingRef.current) return;
    pendingRef.current = false;
    navigate(`/table/${room.id}`);
  }, [room, navigate]);

  useEffect(() => {
    if (!error) return;
    pendingRef.current = false;
    setJoining(null);
  }, [error]);

  useEffect(() => {
    if (status === "online") refreshLobby();
  }, [status, refreshLobby]);

  const tables = lobby;
  const openSeats = tables.reduce((sum, table) => sum + (table.maxPlayers - table.seats), 0);
  const liveRoom = room && room.state !== "resolved" && room.state !== "voided" ? room : null;

  const commitName = () => {
    const clean = draftName.trim();
    if (!clean) return setDraftName(name);
    if (clean !== name) setName(clean);
  };

  const join = (tableId: string) => {
    setJoining(tableId);
    joinTable(tableId);
    navigate(`/table/${tableId}`);
  };

  const copyInvite = async () => {
    if (!liveRoom) return;
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "https://20-down.com";
      await navigator.clipboard.writeText(
        `${origin}${import.meta.env.BASE_URL}table/${liveRoom.id}`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900/50 px-5 py-10 shadow-card sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,rgba(212,168,79,0.14),transparent_45%),radial-gradient(circle_at_15%_100%,rgba(29,107,82,0.28),transparent_55%)]" />
        <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="label flex items-center gap-2">
              <Spade className="h-4 w-4" />
              Free card game in your browser
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-5xl leading-[1.05] text-parchment-100 sm:text-6xl">
              20 Down <span className="text-brass-300">(Zwanzig ab)</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-parchment-200/70 sm:text-lg">
              Play the German trick-taking card game online for free. Three or four players start at
              20 points and race down to zero by winning tricks.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-parchment-200/65">
              <span><strong className="text-parchment-100">Players:</strong> 3–4</span>
              <span><strong className="text-parchment-100">Goal:</strong> reach 0 or below</span>
              <span><strong className="text-parchment-100">Cost:</strong> free, no account</span>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#play" className="btn-primary">Play now <ArrowRight className="h-4 w-4" /></a>
              <Link to="/rules/20-down" className="btn-ghost">Read the rules</Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <span className="chip-live !px-3 !py-1.5 !text-[11px]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
                {tables.length} open table{tables.length === 1 ? "" : "s"}
              </span>
              <span className="chip !px-3 !py-1.5 !text-[11px]">
                <Users className="h-3.5 w-3.5" /> {openSeats} seats free
              </span>
              <span className="chip !px-3 !py-1.5 !text-[11px]">
                <Spade className="h-3.5 w-3.5" /> 3–4 players
              </span>
            </div>
          </div>

          <div className="relative hidden justify-self-end lg:block">
            <div className="relative h-64 w-full max-w-sm">
              <div className="absolute left-4 top-10 -rotate-12">
                <PlayingCard card={{ suit: "hearts", rank: 14 }} size="lg" />
              </div>
              <div className="absolute left-20 top-2 rotate-6">
                <PlayingCard card={{ suit: "spades", rank: 10 }} size="lg" />
              </div>
              <div className="absolute left-36 top-14 -rotate-3">
                <PlayingCard card={{ suit: "diamonds", rank: 13 }} size="lg" />
              </div>
              <div className="absolute bottom-0 right-4 -rotate-6">
                <CardBack size="md" />
              </div>
              <span className="absolute -right-2 top-0 rounded-full border border-brass-400/40 bg-ink-950/80 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-brass-300">
                20 → 0
              </span>
            </div>
          </div>
        </div>
      </section>

      {liveRoom ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brass-400/25 bg-brass-500/[0.07] px-4 py-3 text-sm">
          <p className="text-parchment-200/70">
            You are still seated at <span className="font-semibold text-parchment-100">20 Down</span>.
            {" "}Starting another game will release that seat.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost py-1.5 text-xs" onClick={copyInvite}>
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? "Link copied" : "Copy invite link"}
            </button>
            <Link to={`/table/${liveRoom.id}`} className="btn-quiet py-1.5 text-xs">
              Return to table <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      ) : null}

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="panel flex flex-wrap items-center gap-3 px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brass-400/40 bg-brass-500/10 text-brass-300">
            <Crown className="h-4 w-4" />
          </span>
          <label className="min-w-[12rem] flex-1">
            <span className="label">Your table name</span>
            <input
              className="mt-1 w-full border-0 bg-transparent p-0 font-display text-xl text-parchment-100 outline-none placeholder:text-white/25"
              value={draftName}
              maxLength={24}
              placeholder="Guest"
              onChange={(event) => setDraftName(event.target.value)}
              onBlur={commitName}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  commitName();
                  event.currentTarget.blur();
                }
              }}
            />
          </label>
        </div>
        <div className="panel p-4">
          <p className="label">How a round works</p>
          <p className="mt-2 text-sm leading-relaxed text-parchment-200/65">
            Each player gets 5 cards from a 32-card deck. Choose trump, optionally exchange cards,
            then play tricks. Every trick you win lowers your score by 1.{" "}
            <Link to="/rules/20-down" className="text-brass-300 underline-offset-2 hover:underline">
              Full rules
            </Link>
            .
          </p>
        </div>
      </section>

      <section id="play" className="mt-8 scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="label">Choose your table</p>
            <h2 className="mt-1 font-display text-2xl text-parchment-100">Free play, no account needed</h2>
          </div>
          <p className="max-w-md text-right text-xs leading-relaxed text-parchment-200/45">
            Bots fill free seats so you can start right away. Human players can still join any open seat.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <article className="panel group flex flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-brass-400/30">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-brass-400/30 bg-brass-500/10 text-brass-300">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-xl text-parchment-100">Deal me in with bots</h3>
                <p className="text-xs text-parchment-200/50">Start alone, bots take the rest.</p>
              </div>
            </div>
            <p className="label mt-5">Table size</p>
            <div className="mt-2 flex gap-2">
              {([3, 4] as const).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setBotSeats(count)}
                  className={botSeats === count ? "btn-primary flex-1 py-2 text-xs" : "btn-ghost flex-1 py-2 text-xs"}
                >
                  {count} players
                </button>
              ))}
            </div>
            <div className="mt-auto pt-5">
              <button
                type="button"
                className="btn-primary w-full"
                onClick={() => {
                  pendingRef.current = true;
                  createTable({ game: "zwanzig-ab", vsBots: true, maxPlayers: botSeats });
                }}
              >
                <Spade className="h-4 w-4" /> Deal me in
              </button>
              <Link to={GAME.rulesPath} className="mt-3 block text-center text-[11px] text-parchment-200/40 underline-offset-2 hover:text-parchment-100 hover:underline">
                How to play
              </Link>
            </div>
          </article>

          <article className="panel group flex flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-brass-400/30">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-brass-400/30 bg-brass-500/10 text-brass-300">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-xl text-parchment-100">Open a human table</h3>
                <p className="text-xs text-parchment-200/50">Share the link with friends.</p>
              </div>
            </div>
            <p className="label mt-5">Table size</p>
            <div className="mt-2 flex gap-2">
              {([3, 4] as const).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setHumanSeats(count)}
                  className={humanSeats === count ? "btn-primary flex-1 py-2 text-xs" : "btn-ghost flex-1 py-2 text-xs"}
                >
                  {count} players
                </button>
              ))}
            </div>
            <div className="mt-auto pt-5">
              <button
                type="button"
                className="btn-ghost w-full"
                onClick={() => {
                  pendingRef.current = true;
                  createTable({ game: "zwanzig-ab", vsBots: false, maxPlayers: humanSeats });
                }}
              >
                <Users className="h-4 w-4" /> Open human table
              </button>
              <p className="mt-3 text-center text-[10px] text-parchment-200/35">
                Copy the invite link from the table page.
              </p>
            </div>
          </article>

          <article className="panel group flex flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-brass-400/30">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-brass-400/30 bg-brass-500/10 text-brass-300">
                <Search className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-xl text-parchment-100">Find an open table</h3>
                <p className="text-xs text-parchment-200/50">One click, first available seat.</p>
              </div>
            </div>
            <p className="label mt-5">Looking for</p>
            <p className="mt-2 text-sm text-parchment-100">A free table with an open seat — or a new bot table.</p>
            <div className="mt-auto pt-5">
              <button
                type="button"
                className="btn-ghost w-full"
                onClick={() => {
                  pendingRef.current = true;
                  quickMatch({ maxPlayers: botSeats });
                }}
              >
                <Search className="h-4 w-4" /> Find a table
              </button>
              <p className="mt-3 text-center text-[10px] text-parchment-200/35">
                {tables.length} open table{tables.length === 1 ? "" : "s"} right now.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="label">Open tables</p>
            <h2 className="mt-1 font-display text-2xl text-parchment-100">Free tables</h2>
          </div>
          <button type="button" onClick={refreshLobby} className="btn-quiet px-3 py-1.5 text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        {tables.length === 0 ? (
          <div className="panel flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-brass-300">
              <Spade className="h-6 w-6" />
            </span>
            <p className="font-display text-xl text-parchment-100">No tables yet</p>
            <p className="max-w-md text-sm text-parchment-200/50">
              Open a free table above and bots will fill the seats while you wait.
            </p>
          </div>
        ) : (
          <div className="panel overflow-hidden">
            <div className="hidden grid-cols-[1.4fr_0.7fr_0.7fr_auto] gap-3 border-b border-white/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider text-parchment-200/40 sm:grid">
              <span>Table / host</span>
              <span>Seats</span>
              <span>State</span>
              <span />
            </div>
            <ul className="divide-y divide-white/5">
              {tables.map((table) => {
                const full = table.seats >= table.maxPlayers;
                const started = table.state !== "waiting";
                const canJoin = !started && !full;
                return (
                  <li
                    key={table.id}
                    className="grid gap-2 px-4 py-3 transition hover:bg-white/[0.03] sm:grid-cols-[1.4fr_0.7fr_0.7fr_auto] sm:items-center"
                  >
                    <div>
                      <p className="flex items-center gap-2 text-sm font-semibold text-parchment-100">
                        {table.gameName}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-parchment-200/40">{table.id}</p>
                      <p className="mt-0.5 text-xs text-parchment-200/45">hosted by {table.hostName}</p>
                    </div>
                    <div className="font-mono text-xs text-brass-300">{table.seats}/{table.maxPlayers}</div>
                    <div className="text-xs text-parchment-200/55">
                      {started ? "In progress" : full ? "Full" : "Open"}
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        className={canJoin ? "btn-ghost py-1.5 text-xs" : "btn-quiet py-1.5 text-xs opacity-50"}
                        disabled={!canJoin || joining === table.id}
                        onClick={() => join(table.id)}
                      >
                        {joining === table.id ? "Joining…" : canJoin ? "Join" : "Closed"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
