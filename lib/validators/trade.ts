import { z } from "zod";

const tickerSchema = z
  .string()
  .trim()
  .min(1, "Ticker is required.")
  .max(16, "Ticker must be 16 characters or fewer.")
  .regex(/^[A-Za-z.\-]+$/, "Ticker contains invalid characters.")
  .transform((value) => value.toUpperCase());

const textField = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer.`);

const nullableTextField = (max: number, label: string) => textField(max, label).nullable();

const numericField = (label: string) =>
  z
    .number({
      invalid_type_error: `${label} must be a number.`
    })
    .finite(`${label} must be a valid number.`)
    .nonnegative(`${label} must be zero or greater.`);

const nullableNumericField = (label: string) => numericField(label).nullable();

const dateTimeField = (label: string) =>
  z.string().datetime({ message: `${label} must be a valid ISO datetime.` });

const nullableDateTimeField = (label: string) => dateTimeField(label).nullable();

export const tradeSideSchema = z.enum(["long", "short"]);
export const tradeStatusSchema = z.enum(["planned", "open", "closed", "canceled"]);
export const tradeNoteTypeSchema = z.enum([
  "pre_trade_note",
  "live_trade_note",
  "post_trade_note",
  "market_note",
  "discipline_note",
  "setup_note"
]);
export const emotionStageSchema = z.enum(["pre", "during", "post"]);
export const tradeEventTypeSchema = z.enum([
  "TRADE_OPENED",
  "STOP_MOVED",
  "TARGET_CHANGED",
  "SHARES_ADDED",
  "SHARES_REDUCED",
  "PARTIAL_EXIT",
  "FULL_EXIT",
  "NOTE_ADDED"
]);

export const createTradeSchemaBase = z
  .object({
    userId: z.string().uuid("User ID must be a valid UUID."),
    ticker: tickerSchema,
    side: tradeSideSchema,
    status: tradeStatusSchema.optional(),
    strategy: nullableTextField(120, "Strategy").optional(),
    plannedEntry: nullableNumericField("Planned entry").optional(),
    actualEntry: nullableNumericField("Actual entry").optional(),
    stopLoss: nullableNumericField("Stop loss").optional(),
    takeProfit: nullableNumericField("Take profit").optional(),
    sharesFilled: nullableNumericField("Shares filled").optional(),
    averageEntryPrice: nullableNumericField("Average entry price").optional(),
    averageExitPrice: nullableNumericField("Average exit price").optional(),
    openedAt: nullableDateTimeField("Opened at").optional(),
    closedAt: nullableDateTimeField("Closed at").optional(),
    realizedPnl: nullableNumericField("Realized P/L").optional(),
    entryReason: nullableTextField(500, "Entry reason").optional(),
    exitReason: nullableTextField(500, "Exit reason").optional(),
    marketCondition: nullableTextField(250, "Market condition").optional(),
    note: nullableTextField(1000, "Note").optional(),
    emotion: nullableTextField(64, "Emotion").optional(),
    stage: emotionStageSchema.nullable().optional()
  })
  .strict();

export const createTradeSchema = createTradeSchemaBase.superRefine((data, ctx) => {
    if (data.status === "open" && !data.actualEntry) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["actualEntry"],
        message: "Actual entry is required when status is open."
      });
    }

    if (data.status === "closed" && !data.closedAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["closedAt"],
        message: "Closed at is required when status is closed."
      });
    }
  });

export const createTradeRequestSchema = createTradeSchemaBase
  .omit({
    userId: true,
    averageEntryPrice: true,
    averageExitPrice: true,
    closedAt: true,
    realizedPnl: true,
    exitReason: true,
    note: true,
    emotion: true,
    stage: true
  })
  .strict();

export const updateTradeSchema = z
  .object({
    tradeId: z.string().uuid("Trade ID must be a valid UUID."),
    ticker: tickerSchema.optional(),
    side: tradeSideSchema.nullable().optional(),
    status: tradeStatusSchema.nullable().optional(),
    strategy: nullableTextField(120, "Strategy").optional(),
    plannedEntry: nullableNumericField("Planned entry").optional(),
    actualEntry: nullableNumericField("Actual entry").optional(),
    stopLoss: nullableNumericField("Stop loss").optional(),
    takeProfit: nullableNumericField("Take profit").optional(),
    sharesFilled: nullableNumericField("Shares filled").optional(),
    averageEntryPrice: nullableNumericField("Average entry price").optional(),
    averageExitPrice: nullableNumericField("Average exit price").optional(),
    openedAt: nullableDateTimeField("Opened at").optional(),
    closedAt: nullableDateTimeField("Closed at").optional(),
    realizedPnl: nullableNumericField("Realized P/L").optional(),
    entryReason: nullableTextField(500, "Entry reason").optional(),
    exitReason: nullableTextField(500, "Exit reason").optional(),
    marketCondition: nullableTextField(250, "Market condition").optional(),
    note: nullableTextField(1000, "Note").optional(),
    emotion: nullableTextField(64, "Emotion").optional(),
    stage: emotionStageSchema.nullable().optional()
  })
  .strict()
  .refine(
    (data) =>
      Object.keys(data).some(
        (key) =>
          key !== "tradeId" && data[key as keyof typeof data] !== undefined
      ),
    {
      message: "At least one field must be provided for update.",
      path: ["tradeId"]
    }
  );

export const updateTradeRequestSchema = z
  .object({
    actualEntry: nullableNumericField("Actual entry").optional(),
    stopLoss: nullableNumericField("Stop loss").optional(),
    takeProfit: nullableNumericField("Take profit").optional(),
    sharesFilled: nullableNumericField("Shares filled").optional(),
    status: tradeStatusSchema.nullable().optional(),
    strategy: nullableTextField(120, "Strategy").optional(),
    marketCondition: nullableTextField(250, "Market condition").optional(),
    entryReason: nullableTextField(500, "Entry reason").optional(),
    exitReason: nullableTextField(500, "Exit reason").optional(),
    note: nullableTextField(1000, "Note").optional()
  })
  .strict()
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
      message: "At least one supported field must be provided for update.",
      path: []
    }
  )
  .superRefine((data, ctx) => {
    if (data.status === "open" && data.actualEntry === undefined) {
      return;
    }

    if (data.status === "closed" && data.exitReason === undefined) {
      return;
    }

    if (data.actualEntry !== undefined && data.actualEntry === null && data.status === "open") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["actualEntry"],
        message: "Actual entry cannot be null when status is open."
      });
    }
  });

export const addTradeNoteSchema = z
  .object({
    tradeId: z.string().uuid("Trade ID must be a valid UUID."),
    noteType: tradeNoteTypeSchema,
    content: textField(1000, "Note content")
  })
  .strict();

export const addTradeNoteRequestSchema = z
  .object({
    noteType: z.enum([
      "pre_trade_note",
      "during_trade_note",
      "post_trade_note",
      "market_observation",
      "discipline_note"
    ]),
    content: textField(1000, "Note content")
  })
  .strict();

export const logEmotionSchema = z
  .object({
    tradeId: z.string().uuid("Trade ID must be a valid UUID."),
    stage: emotionStageSchema,
    emotionLabel: textField(64, "Emotion label"),
    intensity: z
      .number({
        invalid_type_error: "Intensity must be a number."
      })
      .int("Intensity must be a whole number.")
      .min(1, "Intensity must be between 1 and 10.")
      .max(10, "Intensity must be between 1 and 10.")
      .nullable()
      .optional(),
    sourceText: nullableTextField(500, "Source text").optional()
  })
  .strict();

export const logEmotionRequestSchema = z
  .object({
    stage: emotionStageSchema,
    emotionLabel: textField(64, "Emotion label"),
    intensity: z
      .number({
        invalid_type_error: "Intensity must be a number."
      })
      .int("Intensity must be a whole number.")
      .min(1, "Intensity must be between 1 and 10.")
      .max(10, "Intensity must be between 1 and 10.")
      .nullable()
      .optional(),
    sourceText: nullableTextField(500, "Source text").optional()
  })
  .strict();

export const partialExitSchema = z
  .object({
    tradeId: z.string().uuid("Trade ID must be a valid UUID."),
    eventType: z.literal("partial_exit").default("partial_exit"),
    price: numericField("Exit price"),
    shares: numericField("Shares exited"),
    note: nullableTextField(500, "Note").optional(),
    createdAt: nullableDateTimeField("Created at").optional()
  })
  .strict();

export const closeTradeSchema = z
  .object({
    tradeId: z.string().uuid("Trade ID must be a valid UUID."),
    status: z.literal("closed").default("closed"),
    averageExitPrice: nullableNumericField("Average exit price").optional(),
    realizedPnl: nullableNumericField("Realized P/L").optional(),
    exitReason: nullableTextField(500, "Exit reason").optional(),
    closedAt: dateTimeField("Closed at"),
    note: nullableTextField(1000, "Note").optional()
  })
  .strict();

export const closeTradeRequestSchema = z
  .object({
    averageExitPrice: nullableNumericField("Average exit price").optional(),
    exitPrice: nullableNumericField("Exit price").optional(),
    realizedPnl: nullableNumericField("Realized P/L").optional(),
    exitReason: nullableTextField(500, "Exit reason").optional(),
    closedAt: nullableDateTimeField("Closed at").optional()
  })
  .strict()
  .refine(
    (data) => data.averageExitPrice !== undefined || data.exitPrice !== undefined || data.exitReason !== undefined || data.realizedPnl !== undefined || data.closedAt !== undefined,
    {
      message: "At least one close-trade field must be provided."
    }
  );

export const tradeEventSchema = z
  .object({
    tradeId: z.string().uuid("Trade ID must be a valid UUID."),
    eventType: tradeEventTypeSchema,
    price: nullableNumericField("Price").optional(),
    shares: nullableNumericField("Shares").optional(),
    note: nullableTextField(500, "Note").optional(),
    createdAt: nullableDateTimeField("Created at").optional()
  })
  .strict();

export type CreateTradeInput = z.infer<typeof createTradeSchema>;
export type CreateTradeRequestInput = z.infer<typeof createTradeRequestSchema>;
export type UpdateTradeInput = z.infer<typeof updateTradeSchema>;
export type UpdateTradeRequestInput = z.infer<typeof updateTradeRequestSchema>;
export type AddTradeNoteInput = z.infer<typeof addTradeNoteSchema>;
export type AddTradeNoteRequestInput = z.infer<typeof addTradeNoteRequestSchema>;
export type LogEmotionInput = z.infer<typeof logEmotionSchema>;
export type LogEmotionRequestInput = z.infer<typeof logEmotionRequestSchema>;
export type PartialExitInput = z.infer<typeof partialExitSchema>;
export type CloseTradeInput = z.infer<typeof closeTradeSchema>;
export type CloseTradeRequestInput = z.infer<typeof closeTradeRequestSchema>;
