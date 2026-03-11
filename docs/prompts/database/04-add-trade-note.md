When the trader adds commentary, reasoning, or observations, store the information as a trade note linked to the active trade.

Possible note types:

- pre_trade_note
- live_trade_note
- post_trade_note
- market_note
- discipline_note
- setup_note

Fields to capture:

- trade_id
- note_type
- content
- timestamp

Examples of note content:
- "Momentum looks weak"
- "This setup feels clean"
- "I chased the entry"
- "Market feels heavy"
- "I should have waited for confirmation"

Rules:
- Do not overwrite the main trade record with note text unless explicitly instructed
- Keep note text close to the trader's original wording
- Store each meaningful note as a separate record
