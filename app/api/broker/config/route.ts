import { NextResponse } from "next/server";

import { loadBrokerConfig, saveBrokerConfig } from "@/lib/broker/config";

/**
 * GET  /api/broker/config  — return current broker config (keys masked)
 * POST /api/broker/config  — save broker config
 */

export async function GET() {
  try {
    const config = await loadBrokerConfig();

    return NextResponse.json({
      provider: config.provider,
      paper: config.paper,
      enabled: config.enabled,
      syncIntervalMs: config.syncIntervalMs,
      lastSyncAt: config.lastSyncAt,
      lastSyncError: config.lastSyncError,
      hasApiKey: config.apiKey.length > 0,
      hasSecretKey: config.secretKey.length > 0,
      apiKeyPreview: config.apiKey
        ? `${config.apiKey.slice(0, 4)}...${config.apiKey.slice(-4)}`
        : "",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load config" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const update: Record<string, unknown> = {};

    if (typeof body.apiKey === "string") update.apiKey = body.apiKey.trim();
    if (typeof body.secretKey === "string") update.secretKey = body.secretKey.trim();
    if (typeof body.paper === "boolean") update.paper = body.paper;
    if (typeof body.enabled === "boolean") update.enabled = body.enabled;
    if (typeof body.syncIntervalMs === "number" && body.syncIntervalMs >= 5000) {
      update.syncIntervalMs = body.syncIntervalMs;
    }

    const saved = await saveBrokerConfig(update);

    return NextResponse.json({
      success: true,
      provider: saved.provider,
      paper: saved.paper,
      enabled: saved.enabled,
      syncIntervalMs: saved.syncIntervalMs,
      hasApiKey: saved.apiKey.length > 0,
      hasSecretKey: saved.secretKey.length > 0,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save config" },
      { status: 500 }
    );
  }
}
