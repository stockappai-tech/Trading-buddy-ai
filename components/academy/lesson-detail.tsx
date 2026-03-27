"use client";

import { ArrowLeft, Clock, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Lesson {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedTime: number;
  content: {
    introduction: string;
    sections: { title: string; content: string; keyPoints?: string[] }[];
    conclusion: string;
  };
  tags: string[];
}

type LessonDetailProps = {
  lesson: Lesson;
  onBack: () => void;
};

export function LessonDetail({ lesson, onBack }: LessonDetailProps) {
  const getDifficultyColor = (difficulty: Lesson["difficulty"]) => {
    switch (difficulty) {
      case "beginner":
        return "text-green-500 bg-green-500/10 border-green-500/20";
      case "intermediate":
        return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20";
      case "advanced":
        return "text-red-500 bg-red-500/10 border-red-500/20";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{lesson.title}</h1>
          <p className="text-muted">{lesson.description}</p>
        </div>
      </div>

      {/* Lesson Meta */}
      <div className="flex items-center gap-4">
        <span
          className={cn(
            "rounded-full border px-3 py-1 text-sm font-medium",
            getDifficultyColor(lesson.difficulty)
          )}
        >
          {lesson.difficulty}
        </span>
        <div className="flex items-center gap-1 text-sm text-muted">
          <Clock className="h-4 w-4" />
          {lesson.estimatedTime} minutes
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        {lesson.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-accent/10 px-3 py-1 text-sm text-accent"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Lesson Content */}
      <div className="space-y-8">
        {/* Introduction */}
        <section className="surface-card glass-highlight rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Introduction</h2>
          <p className="text-muted leading-relaxed">{lesson.content.introduction}</p>
        </section>

        {/* Sections */}
        {lesson.content.sections.map((section, index) => (
          <section key={index} className="surface-card glass-highlight rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">{section.title}</h2>
            <p className="text-muted leading-relaxed mb-4">{section.content}</p>

            {section.keyPoints && (
              <div className="space-y-2">
                <h3 className="font-medium text-foreground">Key Points:</h3>
                <ul className="space-y-1">
                  {section.keyPoints.map((point, pointIndex) => (
                    <li key={pointIndex} className="flex items-start gap-2 text-muted">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-accent flex-shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}

        {/* Conclusion */}
        <section className="surface-card glass-highlight rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Conclusion</h2>
          <p className="text-muted leading-relaxed">{lesson.content.conclusion}</p>
        </section>
      </div>

      {/* Progress/Action Buttons */}
      <div className="flex gap-4 pt-6 border-t border-white/10">
        <button className="button-secondary flex-1">
          Mark as Complete
        </button>
        <button className="button-primary flex-1">
          Take Quiz
        </button>
      </div>
    </div>
  );
}