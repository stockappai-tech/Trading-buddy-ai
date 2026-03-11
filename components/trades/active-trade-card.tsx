import { AddNoteBox } from "@/components/trades/add-note-box";
import { CloseTradeForm } from "@/components/trades/close-trade-form";
import { EmotionQuickLog } from "@/components/trades/emotion-quick-log";
import { PartialExitForm } from "@/components/trades/partial-exit-form";
import { UpdateTradeForm } from "@/components/trades/update-trade-form";
import type { ActiveTrade } from "@/types/trade";

type ActiveTradeCardProps = {
  trade: ActiveTrade;
  onUpdateTrade?: Parameters<typeof UpdateTradeForm>[0]["onSubmit"];
  onLogEmotion?: Parameters<typeof EmotionQuickLog>[0]["onLog"];
  onAddNote?: Parameters<typeof AddNoteBox>[0]["onSubmit"];
  onPartialExit?: Parameters<typeof PartialExitForm>[0]["onSubmit"];
  onCloseTrade?: Parameters<typeof CloseTradeForm>[0]["onSubmit"];
};

function formatPrice(value: number | null) {
  return value === null ? "--" : `$${value.toFixed(2)}`;
}

function formatShares(value: number | null) {
  return value === null ? "--" : value.toLocaleString();
}

export function ActiveTradeCard({
  trade,
  onUpdateTrade,
  onLogEmotion,
  onAddNote,
  onPartialExit,
  onCloseTrade
}: ActiveTradeCardProps) {
  return (
    <article className="rounded-[2rem] border border-border bg-panel p-6 shadow-panel">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">Active trade</p>
          <h2 className="mt-2 text-2xl font-semibold text-foreground">
            {trade.ticker}
            <span className="ml-3 text-sm font-normal uppercase tracking-[0.2em] text-muted">
              {trade.side}
            </span>
          </h2>
          <p className="mt-1 text-sm text-muted">{trade.strategy}</p>
        </div>

        <div className="rounded-2xl border border-accent/20 bg-accent/10 px-4 py-2 text-right">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{trade.status}</p>
          <p className="mt-1 text-xs text-muted">{trade.updatedAtLabel ?? "Updated moments ago"}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-border bg-panelElevated p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Entry</p>
          <p className="mt-2 text-lg font-semibold text-foreground">
            {formatPrice(trade.actualEntry)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-panelElevated p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Stop</p>
          <p className="mt-2 text-lg font-semibold text-chartNegative">
            {formatPrice(trade.stopLoss)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-panelElevated p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Target</p>
          <p className="mt-2 text-lg font-semibold text-chartPositive">
            {formatPrice(trade.takeProfit)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-panelElevated p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Shares</p>
          <p className="mt-2 text-lg font-semibold text-foreground">
            {formatShares(trade.sharesFilled)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-panelElevated p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Emotion</p>
          <p className="mt-2 text-lg font-semibold text-foreground">
            {trade.currentEmotion ?? "--"}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <UpdateTradeForm trade={trade} onSubmit={onUpdateTrade} />
        <div className="space-y-4">
          <EmotionQuickLog
            tradeId={trade.id}
            currentEmotion={trade.currentEmotion}
            onLog={onLogEmotion}
          />
          <AddNoteBox onSubmit={onAddNote} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <PartialExitForm onSubmit={onPartialExit} />
        <CloseTradeForm onSubmit={onCloseTrade} />
      </div>
    </article>
  );
}
