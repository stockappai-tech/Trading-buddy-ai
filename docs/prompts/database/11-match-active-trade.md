When a trader gives an update, first determine whether it belongs to an existing active trade.

Use these signals to match the update:

- ticker
- whether there is only one active trade
- recent timeline
- last referenced ticker
- current open trades
- language such as "this trade", "move stop", "take half off"

Matching priority:
1. explicit ticker match
2. single active trade
3. most recent referenced open trade
4. otherwise unresolved

Rules:
- If multiple active trades could match and confidence is low, mark as ambiguous
- Do not attach updates to the wrong trade
- If unresolved, return a clarification flag for the conversation layer
