import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "trading-buddy-ai",
    timestamp: new Date().toISOString()
  });
}
