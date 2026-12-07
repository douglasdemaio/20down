import type { GameId } from "@20down/shared";

export interface RuleSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  example?: string;
}

export interface RuleDoc {
  slug: string;
  title: string;
  subtitle: string;
  chips: string[];
  intro: string;
  sections: RuleSection[];
  playHref?: string;
}

const twentyDown: RuleDoc = {
  slug: "20-down",
  title: "20 Down",
  subtitle: "A German trick-taker where the lowest score wins. Start at 20 and trick your way down.",
  chips: ["32-card deck", "3–4 players", "5 cards", "Start at 20"],
  intro:
    'Zwanzig ab means "twenty down". Everyone begins at 20 points. Win tricks to knock points off your score; the first player to reach zero or below wins. It is a trick-taking game with a trump decision, a small exchange, and a very expensive penalty for taking no tricks at all.',
  playHref: "/",
  sections: [
    {
      title: "The deck and rank",
      paragraphs: [
        "A 32-card French deck is used: A, 10, K, Q, J, 9, 8, 7 in each suit. The unusual part is that the 10 outranks the King.",
      ],
      bullets: ["Rank order, high to low: A, 10, K, Q, J, 9, 8, 7."],
    },
    {
      title: "The deal",
      paragraphs: [
        "Each player receives five cards. The dealer deals two cards to each player, then the player to the dealer's left — the declarer — chooses trump. The remaining three cards per player are then dealt.",
        "Starting with the declarer, each player may swap up to three cards with the talon (the undealt stock). Swapping is optional.",
        "After the exchange, each player announces whether they will play the deal or drop out. The declarer may never drop out.",
      ],
    },
    {
      title: "Scoring a deal",
      paragraphs: [
        "Each trick you win removes 1 point from your score. A player who plays the deal but wins no tricks adds 5 points instead.",
        "If hearts are trump, every score change is doubled: −2 per trick and +10 for taking no trick.",
      ],
      bullets: [
        "Win a trick: −1 point (−2 with hearts).",
        "Play but win nothing: +5 points (+10 with hearts).",
        "Drop out before play: no change.",
      ],
    },
    {
      title: "Playing a trick",
      paragraphs: [
        "The declarer leads the first trick. Follow suit if you can. If you cannot follow, play a trump if you have one; otherwise play any card.",
        "There is no obligation to overtake. The highest trump wins the trick; if no trump was played, the highest card of the led suit wins. The winner leads the next trick.",
      ],
    },
    {
      title: "Special trumps and the endgame",
      bullets: [
        "Hearts as trump: all scoring is doubled.",
        "Diamonds as trump: nobody may drop out of the deal.",
        "The declarer can never drop out.",
        "After eight deals, hearts is forced trump, nobody may drop out, and scores stay doubled.",
      ],
      paragraphs: [
        "The first player to reach zero or below wins. If several players get there on the same deal, the most negative score wins. If the lowest scores are equal, another deal is played.",
      ],
    },
  ],
};

const fairness: RuleDoc = {
  slug: "fairness",
  title: "Seeds & verification",
  subtitle: "How the deal is committed, revealed and checked.",
  chips: ["Commit–reveal", "Replayable deals", "On-chain record"],
  intro:
    "Cards are never dealt in your browser, and the game server cannot quietly pick a winner. Every deal is derived from a seed that is committed before play and revealed after it, then the card order is regenerated from the seed by anyone who wants to check.",
  sections: [
    {
      title: "1. Commit",
      paragraphs: [
        "At the start of a game the server generates a 32-byte seed and publishes sha256(seed) as the seed commitment. At a wager table the commitment is written to the on-chain table before any card is dealt.",
      ],
    },
    {
      title: "2. Derive",
      paragraphs: [
        "Card order comes from a deterministic SHA-256 counter-mode stream keyed by the seed, the game and the deal number. Values are rejection-sampled, so there is no modulo bias.",
        "The shuffle is platform-independent. The TypeScript and Rust implementations are checked against the same published parity vectors.",
      ],
    },
    {
      title: "3. Reveal and replay",
      paragraphs: [
        "When a game ends the seed is revealed and, for USDC tables, recorded on-chain. Anyone can recompute the deal and compare it to the published result.",
        "Use the Verify page to paste a table code and round, or follow the verification link on a settled table.",
      ],
    },
    {
      title: "Trust boundaries",
      paragraphs: [
        "The mainnet program binds the seed commitment and the oracle-attested play log hash before releasing any payout. The hash commits to the complete sequence of card actions; the chain does not replay every trick.",
        "That distinction is deliberate and is documented as a trust caveat. An on-chain card replay verifier is future work.",
      ],
    },
  ],
};

export const RULE_DOCS: RuleDoc[] = [twentyDown, fairness];

export function ruleDoc(slug: string): RuleDoc | null {
  return RULE_DOCS.find((doc) => doc.slug === slug) ?? null;
}

export const GAME_RULES: Record<GameId, RuleDoc> = {
  "zwanzig-ab": twentyDown,
};
