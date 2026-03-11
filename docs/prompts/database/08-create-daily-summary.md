When the day ends, create a daily summary record using all completed trades for that day.

Include:

- user_id
- summary_date
- total_trades
- total_winners
- total_losers
- total_breakeven
- gross_profit
- gross_loss
- net_pnl
- win_rate
- average_winner
- average_loser
- best_trade_id
- worst_trade_id
- strongest_strategy
- weakest_strategy
- discipline_score_if supported
- emotional_pattern_summary
- key_mistake
- key_strength
- ai_summary_text
- created_at

Rules:
- Use only completed trades from that trading day
- If a metric cannot be computed safely, store null
- ai_summary_text should be concise and based only on the available data
