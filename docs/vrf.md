# Fairness: randomness, commitments and verification

## 1. Commit

When a deal starts, the Table Durable Object generates a 32-byte seed and
publishes `sha256(seed)` as the **seed commitment** before any cards are dealt.

## 2. Derive

Card order comes from a deterministic SHA-256 counter-mode stream keyed by
`(seed, game, deal, ...)` in `@20down/shared`. Values are unbiased via rejection
sampling; the 32-card deck is shuffled with the same stream. The seed and the
complete play log determine every trick, score change and winner.

## 3. Reveal and replay

When the game resolves, the seed is revealed with the final round record.
Anyone can:

1. hash the revealed seed and compare it to the published commitment;
2. re-run the shared TypeScript engine against the recorded actions;
3. compare the replayed scores to the published round record;
4. check the log hash, `sha256(seed || 0x00 || canonical log)`, bound to the
   result.

The **Verify** page does this in the browser against
`/api/verify?room=<id>&round=<n>` on the Worker.

## 4. Trust boundaries

- **Cards (20 Down):** committed seed + log hash. The server is trusted not to
  fabricate a play log while the hidden hand is live; the seed and every action
  are bound to the published record.
- **Randomness:** the server generates the seed and commits to it before play.

## 5. What to check yourself

- `/verify` in the client against any published table code and round.
- `npm run test` verifies shared engine behavior and worker flows.
