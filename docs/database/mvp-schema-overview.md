MVP schema overview

This MVP database starts with six tables:
- users
- trades
- trade_events
- trade_notes
- emotion_logs
- daily_summaries

File:
- /Users/zohargross/Desktop/Stocks AI App/db/schema/001_mvp.sql

Design choices:
- `trades` is the main lifecycle record for planned, open, closed, and canceled trades.
- `trade_events` stores change history such as stop moves, target changes, partial exits, and status changes.
- `trade_notes` stores commentary without polluting the core trade row.
- `emotion_logs` stores separate emotional observations for later analytics.
- `daily_summaries` stores computed end-of-day rollups for a user.

Key mappings from the prompt system:
- `02-create-trade-record` maps to inserts into `trades` and optionally `trade_events`.
- `03-update-open-trade` maps to updates on `trades` plus an event in `trade_events`.
- `04-add-trade-note` maps to `trade_notes`.
- `05-log-emotion` maps to `emotion_logs`.
- `06-log-partial-exit` maps to `trade_events` and updates on `trades`.
- `07-close-trade` maps to final updates on `trades` plus a closing event.
- `08-create-daily-summary` maps to `daily_summaries`.

Deferred tables for later phases:
- period_summaries
- pre_trade_checklists
- strategies

Open implementation decisions:
- whether `users.id` should mirror an auth provider id instead of a generated UUID
- whether `confidence_level` should remain free text or become normalized
- whether `emotion_label` should stay raw text or use an enum plus custom override
