"use client";

import { cn } from "@/lib/utils";

type AcademyCategory = "techniques" | "risk-management" | "psychology";

interface CategoryOption {
  id: AcademyCategory;
  name: string;
  description: string;
  icon: string;
  lessonCount: number;
}

const categories: CategoryOption[] = [
  {
    id: "techniques",
    name: "Trading Techniques",
    description: "Learn proven trading strategies and technical analysis methods",
    icon: "📈",
    lessonCount: 12
  },
  {
    id: "risk-management",
    name: "Risk Management",
    description: "Master position sizing, stop losses, and portfolio protection",
    icon: "🛡️",
    lessonCount: 8
  },
  {
    id: "psychology",
    name: "Trading Psychology",
    description: "Develop mental discipline and emotional control",
    icon: "🧠",
    lessonCount: 10
  }
];

type AcademyCategoriesProps = {
  selectedCategory: AcademyCategory;
  onCategoryChange: (category: AcademyCategory) => void;
};

export function AcademyCategories({ selectedCategory, onCategoryChange }: AcademyCategoriesProps) {
  return (
    <section className="surface-card glass-highlight p-5">
      <h2 className="text-lg font-semibold text-foreground mb-4">Learning Paths</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={cn(
              "rounded-2xl border p-4 text-left transition-all duration-200 ease-apple",
              selectedCategory === category.id
                ? "border-accent/20 bg-accent/10"
                : "border-transparent bg-white/5 hover:border-white/10 hover:bg-white/10"
            )}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">{category.icon}</span>
              <div>
                <h3 className="font-medium text-foreground">{category.name}</h3>
                <p className="text-xs text-muted">{category.lessonCount} lessons</p>
              </div>
            </div>
            <p className="text-sm text-muted leading-relaxed">{category.description}</p>
          </button>
        ))}
      </div>
    </section>
  );
}