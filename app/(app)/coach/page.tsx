"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { CoachChat } from "@/components/coach/coach-chat";
import { PersonaSelector } from "@/components/coach/persona-selector";

export type CoachPersona = "tough-sergeant" | "supportive-friend" | "expert-companion";

export default function CoachPage() {
  const [selectedPersona, setSelectedPersona] = useState<CoachPersona>("expert-companion");

  return (
    <div className="space-y-6">
      <Header
        eyebrow="Premium Feature"
        title="AI Coach"
        description="Get personalized trading advice from your AI coach. Choose your preferred coaching style and get context-aware guidance based on your recent trading history."
      />

      <div className="space-y-6">
        <PersonaSelector
          selectedPersona={selectedPersona}
          onPersonaChange={setSelectedPersona}
        />

        <CoachChat persona={selectedPersona} />
      </div>
    </div>
  );
}