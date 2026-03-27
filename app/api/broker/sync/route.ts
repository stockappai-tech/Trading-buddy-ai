import { NextResponse } from "next/server";

import { loadBrokerConfig, saveBrokerConfig } from "@/lib/broker/config";
import { syncPositions } from "@/lib/broker/sync";

/**
 * POST /api/broker/sync — trigger a manual or scheduled sync.
 * Pulls current positions from Alpaca, opens/closes trades in the local store.
 */

export async function POST() {
  try {
    const config = await loadBrokerConfig();

    if (!config.apiKey || !config.secretKey) {
      return NextResponse.json(
        { error: "Alpaca API keys are not configured. Go to Profile → Broker to set them up." },
        { status: 400 }
      );
    }

    const result = await syncPositions({
      apiKey: config.apiKey,
      secretKey: config.secretKey,
      paper: config.paper,
    });

    const hasErrors = result.errors.length > 0;

    await saveBrokerConfig({
      lastSyncAt: new Date().toISOString(),
      lastSyncError: hasErrors ? result.errors.join("; ") : null,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed";

    await saveBrokerConfig({
      lastSyncAt: new Date().toISOString(),
      lastSyncError: message,
    }).catch(() => {});

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
