# Migration note: remove real-money fields from Durable Object state (DO NOT RUN)

Date: 2026-12-07
Status: **NOT RUN** (review only)

## Context

20 Down removed Solana/USDC/wagering code paths. The app no longer uses money-related
fields or routes. There is no SQL database in this repo. Persistence is Cloudflare
Durable Object storage:

- Lobby DO key: `tables` (array of public table records), `publicTableIds`
- Table DO key: `state` (per-table state object)

## What this migration would do

For each stored table/lobby record, remove/drop legacy money-related fields and normalize
records to the free-play shape:

- Remove: `mode`, `stake`, `fee`, `potStakes`, `potFees`, `chainStatus`, `cluster`,
  `wageringEnabled`, `anteDeadline`, `anteTimeoutMs`, `wallet`, `deposited`, `anted`,
  `createSignature`, `lastSignature`, `tablePda`, `escrowPda`, `status`, `explorerUrl`,
  and any tx/signature fields.
- Keep: table id/game/seats/player names/ready/game state/scores/seed commitment records
  only when compatible.
- Safest behavior: delete/void incompatible in-progress wager-era table state records and
  remove them from lobby listings.

## Data-loss / impact report

- **No user balance/withdrawal/deposit ledger exists in app storage.**
- **No SQL user balance tables/columns exist.**
- Any old in-progress wager table records in DO storage would be discarded/reset by this
  migration.
- Any on-chain escrow state (if any existed outside this app) would become orphaned from the
  app and would require separate manual on-chain/admin handling. The shipped config had
  `wageringEnabled=false`.

## How to apply (manual, only after review)

Implement a one-off admin/maintenance Worker task or script that iterates Durable Object
storage keys and rewrites/removes old records. Do not run automatically during deploy.
