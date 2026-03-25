"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { AcademyCategories } from "@/components/academy/academy-categories";
import { LessonGrid } from "@/components/academy/lesson-grid";
import { LessonDetail } from "@/components/academy/lesson-detail";

export type AcademyCategory = "techniques" | "risk-management" | "psychology";

export interface Lesson {
  id: string;
  title: string;
  description: string;
  category: AcademyCategory;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedTime: number; // in minutes
  content: {
    introduction: string;
    sections: {
      title: string;
      content: string;
      keyPoints?: string[];
    }[];
    conclusion: string;
  };
  tags: string[];
}

export default function AcademyPage() {
  const [selectedCategory, setSelectedCategory] = useState<AcademyCategory>("techniques");
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  if (selectedLesson) {
    return (
      <LessonDetail
        lesson={selectedLesson}
        onBack={() => setSelectedLesson(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Header
        eyebrow="Education"
        title="Trading Academy"
        description="Master the fundamentals of trading with structured lessons on techniques, risk management, and psychology."
      />

      <AcademyCategories
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      <LessonGrid
        category={selectedCategory}
        onLessonSelect={setSelectedLesson}
      />
    </div>
  );
}