import type { PageMeta } from "./site";
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_ALT, SITE_URL } from "./site";

const SCHEMA_ORG = "https://schema.org";

export const PAGE_META: Record<string, PageMeta> = {
  "/": {
    title: "20 Down (Zwanzig ab) – Play the Card Game Online Free",
    description:
      "Play 20 Down (Zwanzig ab) online for free. A German trick-taking card game for 3–4 players: start at 20 points and race to zero. Play against bots or invite friends.",
    path: "/",
    image: DEFAULT_OG_IMAGE,
    imageAlt: DEFAULT_OG_IMAGE_ALT,
    locale: "en",
    type: "website",
  },
  "/rules": {
    title: "Zwanzig ab Rules & How to Play | 20 Down",
    description:
      "Rules for 20 Down (Zwanzig ab): deck, dealing, trump, exchanging cards, scoring, and how to win this German trick-taking card game for 3–4 players.",
    path: "/rules",
    image: DEFAULT_OG_IMAGE,
    imageAlt: DEFAULT_OG_IMAGE_ALT,
    locale: "en",
    type: "website",
  },
  "/rules/20-down": {
    title: "Zwanzig ab Rules (20 Down) – How to Play | 20 Down",
    description:
      "Full Zwanzig ab (20 Down) house rules: 32-card deck, trump choice, card exchange, trick play, scoring, and special hearts/diamonds rules.",
    path: "/rules/20-down",
    image: DEFAULT_OG_IMAGE,
    imageAlt: DEFAULT_OG_IMAGE_ALT,
    locale: "en",
    type: "article",
  },
  "/rules/fairness": {
    title: "Fair Shuffling & Deal Verification | 20 Down",
    description:
      "How 20 Down deals cards fairly: seed commitment before play, deterministic SHA-256 shuffle, and public verification after the game.",
    path: "/rules/fairness",
    image: DEFAULT_OG_IMAGE,
    imageAlt: DEFAULT_OG_IMAGE_ALT,
    locale: "en",
    type: "article",
  },
  "/verify": {
    title: "Verify a Game | 20 Down",
    description:
      "Verify a 20 Down (Zwanzig ab) game by checking the revealed seed against the commitment published before play.",
    path: "/verify",
    image: DEFAULT_OG_IMAGE,
    imageAlt: DEFAULT_OG_IMAGE_ALT,
    locale: "en",
    type: "website",
    noindex: true,
  },
};

export const INDEXABLE_PATHS = ["/", "/rules", "/rules/20-down", "/rules/fairness"];
export const PRERENDER_PATHS = ["/", "/rules", "/rules/20-down", "/rules/fairness", "/verify"];


export function jsonLdForPath(route: string): object[] {
  const base = {
    "@context": SCHEMA_ORG,
  };
  const website = {
    ...base,
    "@type": "WebSite",
    name: "20 Down",
    alternateName: "Zwanzig ab",
    url: SITE_URL,
    inLanguage: "en",
    description: "Play 20 Down (Zwanzig ab), a free German trick-taking card game for 3-4 players, online in your browser.",
  };
  const game = {
    ...base,
    "@type": "Game",
    name: "20 Down",
    alternateName: "Zwanzig ab",
    url: SITE_URL,
    description: "A German trick-taking card game for 3-4 players. Start at 20 points and race to zero by winning tricks.",
    numberOfPlayers: { "@type": "QuantitativeValue", minValue: 3, maxValue: 4 },
    inLanguage: ["en"],
    genre: ["Card game", "Trick-taking game"],
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR", availability: "https://schema.org/InStock" },
  };

  if (route === "/") return [website, game];
  if (route === "/rules" || route === "/rules/20-down") {
    return [
      website,
      {
        ...base,
        "@type": "Article",
        headline: PAGE_META[route]?.title ?? "Zwanzig ab rules",
        description: PAGE_META[route]?.description,
        url: `${SITE_URL}${route}`,
        mainEntityOfPage: `${SITE_URL}${route}`,
        about: { "@type": "Game", name: "20 Down", alternateName: "Zwanzig ab" },
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: "20 Down", url: SITE_URL },
      },
    ];
  }
  if (route === "/rules/fairness") {
    return [
      website,
      {
        ...base,
        "@type": "TechArticle",
        headline: PAGE_META[route]?.title ?? "Fair shuffling",
        description: PAGE_META[route]?.description,
        url: `${SITE_URL}${route}`,
        mainEntityOfPage: `${SITE_URL}${route}`,
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: "20 Down", url: SITE_URL },
      },
    ];
  }
  return [website];
}
