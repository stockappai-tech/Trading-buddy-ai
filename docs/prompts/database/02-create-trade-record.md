When a trader starts a new trade plan or enters a new trade, create a new trade record.

Extract and store these fields if available:

- user_id
- ticker
- side
- strategy
- setup_name
- planned_entry
- actual_entry
- stop_loss
- take_profit
- shares_planned
- shares_filled
- dollar_risk
- account_size_if_stated
- confidence_level
- reason_for_trade
- market_condition
- status
- opened_at
- notes

Rules:
- If the trader is planning but not yet entered, status = "planned"
- If the trader says they entered, status = "open"
- If entry is not confirmed, do not mark as open
- Missing values must be null
- Never estimate price, shares, or risk

Output a database-ready trade object only.
