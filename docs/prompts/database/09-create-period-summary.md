When the user requests a review across a time range, generate a structured performance summary for that period.

Include:

- user_id
- period_start
- period_end
- total_trades
- total_winners
- total_losers
- net_pnl
- win_rate
- average_winner
- average_loser
- best_day
- worst_day
- strongest_strategy
- weakest_strategy
- recurring_emotions
- recurring_mistakes
- improvement_trends
- risk_behavior_notes
- ai_summary_text

Rules:
- Only use trades within the requested range
- Use stored trade data, note logs, and emotion logs when available
- Do not invent trends not supported by the records
- Keep ai_summary_text practical and pattern-based
