import { NextResponse } from "next/server";

import { getAccount, AlpacaApiError } from "@/lib/broker/alpaca";
import { loadBrokerConfig } from "@/lib/broker/config";

/**
 * GET /api/broker/status — test connection to Alpaca and return account info.
 */

export async function GET() {
  try {
    const config = await loadBrokerConfig();

    if (!config.apiKey || !config.secretKey) {
      return NextResponse.json({
        connected: false,
        message: "API keys not configured",
      });
    }

    const account = await getAccount({
      apiKey: config.apiKey,
      secretKey: config.secretKey,
      paper: config.paper,
    });

    return NextResponse.json({
      connected: true,
      account: {
        id: account.id,
        status: account.status,
        currency: account.currency,
        buyingPower: account.buying_power,
        cash: account.cash,
        portfolioValue: account.portfolio_value,
        equity: account.equity,
        daytradeCount: account.daytrade_count,
        patternDayTrader: account.pattern_day_trader,
      },
    });
  } catch (error) {
    const message = error instanceof AlpacaApiError
      ? `Alpaca ${error.status}: ${error.message}`
      : error instanceof Error
        ? error.message
        : "Connection failed";

    return NextResponse.json({
      connected: false,
      message,
    });
  }
}
