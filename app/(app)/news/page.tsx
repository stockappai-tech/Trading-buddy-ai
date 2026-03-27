"use client";

import { Newspaper, TrendingUp, Clock, ExternalLink, Search, Filter } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  ticker: string;
  sentiment: "positive" | "negative" | "neutral";
  timestamp: string;
  source: string;
  link?: string;
}

const mockNews: NewsItem[] = [
  {
    id: "1",
    title: "Apple announces record quarterly revenue",
    summary: "Apple reported Q1 earnings beating analyst expectations with strong iPhone sales.",
    ticker: "AAPL",
    sentiment: "positive",
    timestamp: "2 hours ago",
    source: "Bloomberg",
    link: "#"
  },
  {
    id: "2",
    title: "Tesla stock declines on production concerns",
    summary: "Tesla faces manufacturing challenges affecting Q1 production targets.",
    ticker: "TSLA",
    sentiment: "negative",
    timestamp: "4 hours ago",
    source: "Reuters",
    link: "#"
  },
  {
    id: "3",
    title: "NVIDIA announces new AI chip lineup",
    summary: "NVIDIA unveils next-generation AI processors targeting enterprise market.",
    ticker: "NVDA",
    sentiment: "positive",
    timestamp: "6 hours ago",
    source: "TechCrunch",
    link: "#"
  },
  {
    id: "4",
    title: "Market rally continues amid inflation easing",
    summary: "S&P 500 reaches new highs as inflation data comes in better than expected.",
    ticker: "SPY",
    sentiment: "positive",
    timestamp: "8 hours ago",
    source: "CNBC",
    link: "#"
  },
  {
    id: "5",
    title: "Tech earnings season underway",
    summary: "Major tech companies report mixed results as market navigates economic uncertainty.",
    ticker: "QQQ",
    sentiment: "neutral",
    timestamp: "1 day ago",
    source: "Yahoo Finance",
    link: "#"
  }
];

const sentimentColors = {
  positive: "bg-green-500/10 text-green-400 border-green-500/20",
  negative: "bg-red-500/10 text-red-400 border-red-500/20",
  neutral: "bg-blue-500/10 text-blue-400 border-blue-500/20"
};

export default function NewsPage() {
  const [news, setNews] = useState(mockNews);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSentiment, setSelectedSentiment] = useState<string | null>(null);

  const filteredNews = news.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.ticker.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSentiment = !selectedSentiment || item.sentiment === selectedSentiment;
    
    return matchesSearch && matchesSentiment;
  });

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/20">
            <Newspaper className="h-5 w-5 text-blue-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Real-Time News</h1>
            <p className="text-sm text-muted">Stay updated with market-moving news and updates</p>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:gap-2">
        <div className="flex-1 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <Search className="h-4 w-4 text-muted" />
          <input
            type="text"
            placeholder="Search news, tickers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 bg-transparent outline-none text-foreground placeholder-muted"
          />
        </div>
        <div className="flex gap-2">
          {(["positive", "negative", "neutral"] as const).map((sentiment) => (
            <button
              key={sentiment}
              onClick={() => setSelectedSentiment(selectedSentiment === sentiment ? null : sentiment)}
              className={cn(
                "px-4 py-2 rounded-xl border text-sm font-medium transition-all",
                selectedSentiment === sentiment
                  ? sentimentColors[sentiment]
                  : "border-white/10 text-muted hover:border-white/20 hover:text-foreground"
              )}
            >
              {sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* News Feed */}
      <div className="space-y-3 max-w-4xl">
        {filteredNews.map((item) => (
          <div
            key={item.id}
            className="surface-card glass-highlight rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all hover:bg-white/8"
          >
            {/* News Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted leading-6 mb-3">{item.summary}</p>

                {/* Meta Information */}
                <div className="flex flex-wrap items-center gap-3">
                  <span className="pill-status bg-accent/20 text-accent border-accent/20">{item.ticker}</span>
                  <span className={cn(
                    "pill-status border",
                    sentimentColors[item.sentiment]
                  )}>
                    {item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1)}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted">
                    <Clock className="h-3 w-3" />
                    {item.timestamp}
                  </span>
                  <span className="text-xs text-muted">• {item.source}</span>
                </div>
              </div>

              {/* Read More Button */}
              <a
                href={item.link}
                className="mt-3 sm:mt-0 button-secondary h-10 px-3 flex items-center gap-2 text-sm whitespace-nowrap"
              >
                <span>Read</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredNews.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center max-w-4xl">
          <Newspaper className="h-12 w-12 text-muted mx-auto mb-4 opacity-50" />
          <h3 className="text-foreground font-semibold mb-2">No news found</h3>
          <p className="text-sm text-muted">Try a different search term or remove filters to see more news</p>
        </div>
      )}

      {/* Refresh Info */}
      <div className="mt-8 pt-6 border-t border-white/10">
        <p className="text-xs text-muted text-center">
          News updates in real-time. Last updated: just now
        </p>
      </div>
    </div>
  );
}
