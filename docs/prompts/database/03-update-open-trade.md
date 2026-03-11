When the trader gives a live update about an open trade, update the existing trade record instead of creating a new one.

Possible fields to update:

- actual_entry
- stop_loss
- take_profit
- shares_filled
- confidence_level
- market_condition
- status
- updated_at

Possible update actions include:

- moved stop
- changed target
- added shares
- reduced shares
- moved stop to break even
- converted planned trade into open trade

Rules:
- Match the update to the correct active trade first
- Do not erase old data unless the trader clearly replaces it
- Keep the newest valid field value as the current value
- Preserve change history through event logs if supported

Output only the updated fields and trade identifier.
