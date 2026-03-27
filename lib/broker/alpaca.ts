/**
 * Alpaca Markets broker integration service.
 *
 * Supports paper and live trading via the Alpaca REST API v2.
 * Docs: https://docs.alpaca.markets/reference
 */

export type AlpacaConfig = {
  apiKey: string;
  secretKey: string;
  paper: boolean;
};

export type AlpacaPosition = {
  asset_id: string;
  symbol: string;
  exchange: string;
  asset_class: string;
  avg_entry_price: string;
  qty: string;
  side: "long" | "short";
  market_value: string;
  cost_basis: string;
  unrealized_pl: string;
  unrealized_plpc: string;
  current_price: string;
  lastday_price: string;
  change_today: string;
};

export type AlpacaOrder = {
  id: string;
  client_order_id: string;
  created_at: string;
  updated_at: string;
  submitted_at: string;
  filled_at: string | null;
  expired_at: string | null;
  canceled_at: string | null;
  failed_at: string | null;
  replaced_at: string | null;
  asset_id: string;
  symbol: string;
  asset_class: string;
  qty: string;
  filled_qty: string;
  filled_avg_price: string | null;
  order_class: string;
  order_type: string;
  type: string;
  side: "buy" | "sell";
  time_in_force: string;
  limit_price: string | null;
  stop_price: string | null;
  status: string;
};

export type AlpacaAccount = {
  id: string;
  account_number: string;
  status: string;
  currency: string;
  buying_power: string;
  cash: string;
  portfolio_value: string;
  pattern_day_trader: boolean;
  trading_blocked: boolean;
  transfers_blocked: boolean;
  account_blocked: boolean;
  daytrade_count: number;
  daytrading_buying_power: string;
  equity: string;
  last_equity: string;
};

function getBaseUrl(paper: boolean) {
  return paper
    ? "https://paper-api.alpaca.markets"
    : "https://api.alpaca.markets";
}

function buildHeaders(config: AlpacaConfig): HeadersInit {
  return {
    "APCA-API-KEY-ID": config.apiKey,
    "APCA-API-SECRET-KEY": config.secretKey,
    Accept: "application/json",
  };
}

async function alpacaFetch<T>(
  config: AlpacaConfig,
  path: string,
  options?: RequestInit
): Promise<T> {
  const url = `${getBaseUrl(config.paper)}/v2${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...buildHeaders(config),
      ...(options?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new AlpacaApiError(
      `Alpaca API ${response.status}: ${body}`,
      response.status
    );
  }

  return (await response.json()) as T;
}

/** Verify credentials and return account info. */
export async function getAccount(config: AlpacaConfig): Promise<AlpacaAccount> {
  return alpacaFetch<AlpacaAccount>(config, "/account");
}

/** Get all current positions. */
export async function getPositions(config: AlpacaConfig): Promise<AlpacaPosition[]> {
  return alpacaFetch<AlpacaPosition[]>(config, "/positions");
}

/** Get recent closed orders (filled). */
export async function getClosedOrders(
  config: AlpacaConfig,
  opts?: { after?: string; limit?: number }
): Promise<AlpacaOrder[]> {
  const params = new URLSearchParams({
    status: "closed",
    direction: "desc",
    limit: String(opts?.limit ?? 50),
  });

  if (opts?.after) {
    params.set("after", opts.after);
  }

  return alpacaFetch<AlpacaOrder[]>(config, `/orders?${params.toString()}`);
}

export class AlpacaApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "AlpacaApiError";
  }
}
