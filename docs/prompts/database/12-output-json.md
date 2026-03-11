All database prompt outputs must be returned as structured JSON.

General rules:
- use null for missing fields
- do not include commentary outside the JSON
- preserve numeric fields as numbers
- preserve timestamps in ISO format when available
- include action_type to show what the database layer should do

Allowed action_type values:
- create_trade
- update_trade
- add_note
- log_emotion
- partial_exit
- close_trade
- create_daily_summary
- create_period_summary
- validation_error
- ambiguous_match

Example create trade output:

{
  "action_type": "create_trade",
  "data": {
    "ticker": "AMD",
    "side": "long",
    "strategy": "breakout",
    "planned_entry": 176.2,
    "actual_entry": 176.35,
    "stop_loss": 174.9,
    "take_profit": 179.8,
    "shares_filled": 300,
    "status": "open",
    "reason_for_trade": "breakout above resistance",
    "confidence_level": "calm",
    "notes": null
  }
}

Example emotion log output:

{
  "action_type": "log_emotion",
  "data": {
    "trade_id": "trade_123",
    "emotion_stage": "during",
    "emotion_label": "nervous",
    "emotion_intensity_if_stated": null,
    "source_text": "Feeling nervous now",
    "timestamp": "2026-03-10T10:42:00Z"
  }
}
