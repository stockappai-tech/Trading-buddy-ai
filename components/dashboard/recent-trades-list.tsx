import type { TradeCardItem } from "@/types/trade";

type RecentTradesListProps = {
  title: string;
  description: string;
  trades: TradeCardItem[];
};

export function RecentTradesList({
  title,
  description,
  trades
}: RecentTradesListProps) {
  return (
    <section className="rounded-3xl border border-border bg-panel p-6 shadow-panel">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-muted">{description}</p>
      </div>

      <div className="mt-6 space-y-3">
        {trades.map((trade) => (
          <article
            key={trade.id}
            className="rounded-2xl border border-border bg-panelElevated p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-foreground">
                  {trade.ticker}
                  <span className="ml-2 text-sm font-normal text-muted">{trade.side}</span>
                </p>
                <p className="text-sm text-muted">{trade.strategy}</p>
              </div>
              <span className="rounded-full border border-accent/20 bg-accent/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                {trade.status}
              </span>
            </div>

            <div className="mt-4 grid gap-3 text-sm md:grid-cols-4">
              <div>
                <p className="text-muted">Entry</p>
                <p className="mt-1 text-foreground">{trade.entry}</p>
              </div>
              <div>
                <p className="text-muted">Stop</p>
                <p className="mt-1 text-foreground">{trade.stopLoss}</p>
              </div>
              <div>
                <p className="text-muted">Target</p>
                <p className="mt-1 text-foreground">{trade.takeProfit}</p>
              </div>
              <div>
                <p className="text-muted">Emotion</p>
                <p className="mt-1 text-foreground">{trade.emotion}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
