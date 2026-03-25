"use client";

import { Clock, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AcademyCategory, Lesson } from "@/app/(app)/academy/page";

// Mock lesson data - in a real app, this would come from an API or database
const mockLessons: Record<AcademyCategory, Lesson[]> = {
  techniques: [
    {
      id: "trend-following",
      title: "Trend Following Strategies",
      description: "Learn how to identify and trade with market trends using moving averages and trend lines.",
      category: "techniques",
      difficulty: "beginner",
      estimatedTime: 15,
      content: {
        introduction: "Trend following is one of the most reliable trading strategies...",
        sections: [
          {
            title: "Identifying Trends",
            content: "Trends are the directional movement of prices over time...",
            keyPoints: ["Use moving averages", "Look for higher highs/higher lows", "Confirm with volume"]
          },
          {
            title: "Entry and Exit Rules",
            content: "Once a trend is identified, you need clear rules for entering and exiting trades...",
            keyPoints: ["Enter on pullbacks", "Use trailing stops", "Let profits run"]
          }
        ],
        conclusion: "Mastering trend following takes practice but offers consistent results..."
      },
      tags: ["technical analysis", "moving averages", "trend lines"]
    },
    {
      id: "breakout-trading",
      title: "Breakout Trading",
      description: "Master the art of trading breakouts from consolidation patterns and key levels.",
      category: "techniques",
      difficulty: "intermediate",
      estimatedTime: 20,
      content: {
        introduction: "Breakout trading capitalizes on price movements that break through resistance levels...",
        sections: [
          {
            title: "Identifying Breakout Setups",
            content: "Look for consolidation patterns that form before breakouts...",
            keyPoints: ["Tight consolidation", "Volume confirmation", "False breakouts"]
          }
        ],
        conclusion: "Breakout trading can be highly profitable when done correctly..."
      },
      tags: ["breakouts", "resistance", "volume"]
    },
    {
      id: "scalping-basics",
      title: "Scalping Fundamentals",
      description: "Learn the fast-paced world of scalping with quick entries and exits.",
      category: "techniques",
      difficulty: "advanced",
      estimatedTime: 25,
      content: {
        introduction: "Scalping involves making dozens or hundreds of trades per day...",
        sections: [
          {
            title: "Scalping Mindset",
            content: "Scalping requires intense focus and discipline...",
            keyPoints: ["Quick decisions", "Strict risk management", "High volume"]
          }
        ],
        conclusion: "Scalping is not for everyone but can be very profitable for the right trader..."
      },
      tags: ["scalping", "day trading", "quick trades"]
    }
  ],
  "risk-management": [
    {
      id: "position-sizing",
      title: "Position Sizing Strategies",
      description: "Learn how to determine the right position size for each trade.",
      category: "risk-management",
      difficulty: "beginner",
      estimatedTime: 12,
      content: {
        introduction: "Position sizing is the most important aspect of risk management...",
        sections: [
          {
            title: "Fixed Percentage Method",
            content: "Risk a fixed percentage of your account on each trade...",
            keyPoints: ["1-2% per trade", "Account protection", "Consistent risk"]
          }
        ],
        conclusion: "Proper position sizing protects your capital and allows you to trade another day..."
      },
      tags: ["position sizing", "risk management", "capital protection"]
    },
    {
      id: "stop-loss-placement",
      title: "Stop Loss Placement",
      description: "Master the art of placing effective stop losses to protect your trades.",
      category: "risk-management",
      difficulty: "intermediate",
      estimatedTime: 18,
      content: {
        introduction: "Stop losses are your first line of defense against large losses...",
        sections: [
          {
            title: "Technical Stop Losses",
            content: "Place stops based on technical levels...",
            keyPoints: ["Support/resistance", "Moving averages", "ATR-based stops"]
          }
        ],
        conclusion: "Proper stop loss placement is crucial for long-term trading success..."
      },
      tags: ["stop losses", "risk management", "technical analysis"]
    }
  ],
  psychology: [
    {
      id: "emotional-control",
      title: "Emotional Control",
      description: "Develop the mental discipline needed to control emotions during trading.",
      category: "psychology",
      difficulty: "beginner",
      estimatedTime: 14,
      content: {
        introduction: "Trading psychology is often the difference between success and failure...",
        sections: [
          {
            title: "Recognizing Emotions",
            content: "Learn to identify fear, greed, and hope in your trading...",
            keyPoints: ["Fear of missing out", "Greed for more profits", "Hope in losing positions"]
          }
        ],
        conclusion: "Emotional control comes with experience and self-awareness..."
      },
      tags: ["psychology", "emotions", "discipline"]
    },
    {
      id: "trading-journal",
      title: "Trading Journal Mastery",
      description: "Learn how to maintain an effective trading journal for continuous improvement.",
      category: "psychology",
      difficulty: "intermediate",
      estimatedTime: 16,
      content: {
        introduction: "A trading journal is your roadmap to improvement...",
        sections: [
          {
            title: "What to Track",
            content: "Record more than just wins and losses...",
            keyPoints: ["Entry/exit reasons", "Emotional state", "Market conditions"]
          }
        ],
        conclusion: "Consistent journaling leads to consistent improvement..."
      },
      tags: ["journaling", "self-improvement", "analysis"]
    }
  ]
};

type LessonGridProps = {
  category: AcademyCategory;
  onLessonSelect: (lesson: Lesson) => void;
};

export function LessonGrid({ category, onLessonSelect }: LessonGridProps) {
  const lessons = mockLessons[category];

  const getDifficultyColor = (difficulty: Lesson["difficulty"]) => {
    switch (difficulty) {
      case "beginner":
        return "text-green-500 bg-green-500/10";
      case "intermediate":
        return "text-yellow-500 bg-yellow-500/10";
      case "advanced":
        return "text-red-500 bg-red-500/10";
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">
          {category === "techniques" && "Trading Techniques"}
          {category === "risk-management" && "Risk Management"}
          {category === "psychology" && "Trading Psychology"}
        </h2>
        <span className="text-sm text-muted">{lessons.length} lessons</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson) => (
          <button
            key={lesson.id}
            onClick={() => onLessonSelect(lesson)}
            className="surface-card glass-highlight rounded-2xl p-5 text-left transition-all duration-200 ease-apple hover:scale-[1.02] hover:shadow-float"
          >
            <div className="mb-3">
              <div className="flex items-center justify-between mb-2">
                <span
                  className={cn(
                    "rounded-full px-2 py-1 text-xs font-medium",
                    getDifficultyColor(lesson.difficulty)
                  )}
                >
                  {lesson.difficulty}
                </span>
                <div className="flex items-center gap-1 text-xs text-muted">
                  <Clock className="h-3 w-3" />
                  {lesson.estimatedTime}m
                </div>
              </div>
              <h3 className="font-medium text-foreground mb-2">{lesson.title}</h3>
              <p className="text-sm text-muted leading-relaxed line-clamp-2">
                {lesson.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-1">
              {lesson.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-muted"
                >
                  {tag}
                </span>
              ))}
              {lesson.tags.length > 2 && (
                <span className="text-xs text-muted">+{lesson.tags.length - 2} more</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}