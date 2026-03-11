For every trade-related interaction, extract structured data for database storage.

Possible fields include:

ticker
side
strategy
planned_entry
actual_entry
stop_loss
take_profit
shares
dollar_risk
reason_for_trade
emotion_pre
emotion_during
emotion_post
confidence_level
notes
exit_price
exit_type
exit_reason
timestamp

If a field is missing, leave it empty.

Never invent data.

Example structured output:

{
  "ticker": "AMD",
  "side": "long",
  "strategy": "breakout",
  "planned_entry": 176.20,
  "actual_entry": 176.35,
  "stop_loss": 174.90,
  "take_profit": 179.80,
  "shares": 300,
  "emotion_pre": "calm",
  "exit_price": null,
  "exit_type": null,
  "notes": "watching breakout above resistance"
}
