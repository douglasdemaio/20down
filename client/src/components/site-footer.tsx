import { Link } from "react-router-dom";
import { useTipJar } from "./tip-jar";

export function SiteFooter() {
  const { openTipJar } = useTipJar();
  return (
    <footer className="mt-16 border-t border-white/10 bg-ink-950/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <p className="font-display text-lg text-parchment-100">20 Down</p>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-parchment-200/50">
            A three- or four-player trick-taking game. Play free against bots or invite friends.
          </p>
        </div>
        <div>
          <p className="label mb-3">Play</p>
          <ul className="space-y-2 text-sm text-parchment-200/60">
            <li><Link className="hover:text-parchment-100" to="/">Lobby</Link></li>
            <li><Link className="hover:text-parchment-100" to="/rules">House rules</Link></li>
            <li><Link className="hover:text-parchment-100" to="/verify">Verify a round</Link></li>
          </ul>
        </div>
        <div>
          <p className="label mb-3">Fair play</p>
          <ul className="space-y-2 text-sm text-parchment-200/60">
            <li><Link className="hover:text-parchment-100" to="/rules/fairness">Seeds &amp; verification</Link></li>
            <li><Link className="hover:text-parchment-100" to="/rules/20-down">How to play</Link></li>
          </ul>
        </div>
        <div>
          <p className="label mb-3">Support</p>
          <p className="text-xs leading-relaxed text-parchment-200/50">
            20 Down is free to play. If you enjoy it, you can leave an optional tip.
          </p>
          <button
            type="button"
            onClick={openTipJar}
            className="mt-3 inline-block text-xs text-brass-300 hover:text-brass-400"
          >
            Tip jar →
          </button>
        </div>
      </div>
      <div className="border-t border-white/5 px-4 py-4 text-center font-mono text-[10px] uppercase tracking-widest text-parchment-200/30">
        Free play · 3–4 players · Bots or friends
      </div>
    </footer>
  );
}
