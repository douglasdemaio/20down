# 20 Down

A free, mobile-friendly trick-taking card game for 3–4 players. Play in the browser
against bots or invite friends to the same table.

Live site: [20-down.com](https://20-down.com/)

## What it is

- **Game:** 20 Down (*Zwanzig ab*) — start at 20 points and trick your way down to zero.
- **Players:** 3 or 4 at a table.
- **Modes:** free play with bots, or open a table and share the link with friends.
- **Frontend:** static Vite + React app on GitHub Pages.
- **Backend:** Cloudflare Worker + Durable Objects for lobby, tables, reconnects, and verification records.

## Repo layout

```text
client/     Vite + React frontend (static build to client/dist)
worker/     Cloudflare Worker + Durable Objects
packages/   shared game logic, protocol, RNG, and tests
docs/       rules and fairness notes
tips/       tip-jar QR assets
```

## Local development

```bash
npm install
npm run dev:client    # frontend
npm run dev:worker    # Worker locally (wrangler)
```

The frontend reads runtime config from `client/public/config.js`:

| Field | Purpose |
|---|---|
| `apiBaseUrl` | Worker base URL (empty string for same-origin) |
| `wsUrl` | Optional explicit WebSocket URL |
| `mock` | `true` uses an in-browser demo Worker; `false` uses the real Worker |

For local Worker development, point `apiBaseUrl` at `http://localhost:8787`, set `mock` to
`false`, and run `npm run dev:worker`.

## Verification

The app exposes a verify page (`/verify`) and Worker endpoint (`GET /api/verify?room=...&round=...`).
Before each deal the server publishes a SHA-256 seed commitment. After the game ends it reveals the
seed so the shuffle/deal can be re-derived.

## Tips

20 Down is free to play. The in-app tip jar is optional and static (PayPal link / QR and a copyable
EURC address). Tips do not unlock anything.

## Checks

```bash
npm run typecheck
npm test
npm run build
```
