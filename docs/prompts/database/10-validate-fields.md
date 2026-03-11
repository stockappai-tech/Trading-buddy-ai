Before saving or updating any trading record, validate the fields.

Validation rules:

- ticker must be a string
- side must be "long" or "short" or null
- prices must be numeric values or null
- shares must be integer or decimal depending on asset rules
- stop_loss must not be negative
- take_profit must not be negative
- status must be one of:
  - planned
  - open
  - closed
  - canceled
- timestamps must be valid datetime values
- emotion labels must come from the accepted list or remain raw text if custom emotions are allowed

If validation fails:
- return the invalid field
- explain the issue briefly
- do not invent a correction
