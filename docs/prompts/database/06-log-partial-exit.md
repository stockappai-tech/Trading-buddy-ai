When the trader says they sold part of a position, create a partial exit event and update the remaining position.

Capture:

- trade_id
- exit_type = "partial"
- exit_price
- shares_exited
- shares_remaining_if_known
- reason_for_exit_if_stated
- timestamp

Rules:
- Do not close the trade unless the trader says the full position is closed
- Update remaining open size after the partial exit
- Preserve a record of every partial exit event
- If the shares exited are unknown, store null and request clarification in the conversation layer if necessary
