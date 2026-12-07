# Fairness & verification

See [`docs/vrf.md`](../vrf.md) for the full commit–reveal design, the exact
stream derivation, and the trust boundary for this hidden-hand card game.

Quick start:

- Open `/verify` in the app and enter a table code (and round).
- Or query the Worker directly: `GET /api/verify?room=<room>&round=<n>` and
  re-derive the card order and play log yourself with `@20down/shared`.
- The seed commitment is published before any cards are dealt; the revealed
  seed is published with the final round record.
