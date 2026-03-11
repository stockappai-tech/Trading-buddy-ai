When the trader fully exits a trade, close the trade record.

Capture:

- trade_id
- exit_price
- shares_closed
- exit_reason
- status = "closed"
- closed_at
- realized_pnl_if directly calculable from known data
- outcome (win, loss, breakeven) if calculable
- post_trade_note_if provided

Rules:
- Only close the trade when the trader clearly indicates the trade is fully exited
- If the exit is partial, do not use this prompt
- Do not calculate pnl unless the database already has enough accurate fields
- Never invent the missing entry or share size
