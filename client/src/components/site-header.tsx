import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Heart, Menu, Spade, X } from "lucide-react";
import { config } from "@/lib/config";
import { useGameSocket } from "./game-socket-provider";
import { useTipJar } from "./tip-jar";

const NAV_ITEMS = [
  { to: "/", label: "Lobby", end: true },
  { to: "/rules", label: "Rules" },
  { to: "/verify", label: "Verify" },
];

export function SiteHeader() {
  const { status } = useGameSocket();
  const { openTipJar } = useTipJar();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="20 Down home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brass-400/40 bg-brass-500/10 text-brass-300">
            <Spade className="h-4 w-4" />
          </span>
          <span>
            <span className="block font-display text-lg leading-none text-parchment-100">20 Down</span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-brass-400/70">
              trick-taking club
            </span>
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm transition ${
                  isActive
                    ? "bg-white/10 text-parchment-100"
                    : "text-parchment-200/60 hover:bg-white/5 hover:text-parchment-100"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={openTipJar}
            className="rounded-lg px-3 py-2 text-sm text-parchment-200/60 transition hover:bg-white/5 hover:text-parchment-100"
          >
            Tip jar
          </button>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span
            className={`chip hidden !px-2 !py-1 !text-[9px] sm:inline-flex ${
              status === "online" ? "chip-live" : ""
            }`}
            title={config.mock ? "Simulated Worker" : "Cloudflare Worker"}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                status === "online" ? "animate-pulse bg-emerald-300" : "bg-coral-400"
              }`}
            />
            {config.mock ? "demo" : status}
          </span>

          <button type="button" className="btn-ghost hidden !py-2 text-xs md:inline-flex" onClick={openTipJar}>
            <Heart className="h-3.5 w-3.5" /> Tip jar
          </button>

          <button
            type="button"
            className="btn-quiet !px-2 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-white/10 bg-ink-900/95 px-4 py-3 md:hidden">
          <div className="grid gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm ${
                    isActive ? "bg-white/10 text-parchment-100" : "text-parchment-200/70"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openTipJar();
              }}
              className="rounded-lg px-3 py-2 text-left text-sm text-parchment-200/70"
            >
              Tip jar
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
