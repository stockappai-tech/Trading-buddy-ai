"use client";

import { cn } from "@/lib/utils";
import type { CoachPersona } from "@/app/(app)/coach/page";

type PersonaOption = {
  id: CoachPersona;
  name: string;
  description: string;
  traits: string[];
  icon: string;
};

const personas: PersonaOption[] = [
  {
    id: "tough-sergeant",
    name: "Tough Sergeant",
    description: "Strict discipline and no-nonsense accountability",
    traits: ["Direct feedback", "Discipline focus", "Performance driven"],
    icon: "🎖️"
  },
  {
    id: "supportive-friend",
    name: "Supportive Friend",
    description: "Emotional support and encouragement",
    traits: ["Empathetic", "Encouraging", "Understanding"],
    icon: "🤝"
  },
  {
    id: "expert-companion",
    name: "Expert Companion",
    description: "Data-driven logic and strategic guidance",
    traits: ["Analytical", "Strategic", "Evidence-based"],
    icon: "📊"
  }
];

type PersonaSelectorProps = {
  selectedPersona: CoachPersona;
  onPersonaChange: (persona: CoachPersona) => void;
};

export function PersonaSelector({ selectedPersona, onPersonaChange }: PersonaSelectorProps) {
  return (
    <section className="surface-card glass-highlight p-5">
      <h2 className="text-lg font-semibold text-foreground">Choose Your Coach</h2>
      <p className="mt-1 text-sm text-muted">
        Select the coaching style that best fits your needs. Each persona brings unique strengths to guide your trading journey.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {personas.map((persona) => (
          <button
            key={persona.id}
            onClick={() => onPersonaChange(persona.id)}
            className={cn(
              "rounded-2xl border p-4 text-left transition-all duration-200 ease-apple",
              selectedPersona === persona.id
                ? "border-accent/20 bg-accent/10"
                : "border-transparent bg-white/5 hover:border-white/10 hover:bg-white/10"
            )}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{persona.icon}</span>
              <div>
                <h3 className="font-medium text-foreground">{persona.name}</h3>
                <p className="text-xs text-muted">{persona.description}</p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1">
              {persona.traits.map((trait) => (
                <span
                  key={trait}
                  className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-muted"
                >
                  {trait}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}