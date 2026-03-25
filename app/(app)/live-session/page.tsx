"use client";

import { LiveSessionRecorder } from "@/components/live-session/LiveSessionRecorder";

export default function LiveSessionPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Live Session Recording</h1>
        <p className="mt-2 text-muted">
          Record your trading thoughts in real-time. The AI will analyze your session and provide insights.
        </p>
      </div>

      <LiveSessionRecorder />
    </div>
  );
}