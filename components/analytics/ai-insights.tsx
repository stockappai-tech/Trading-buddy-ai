"use client";

interface AIInsightsProps {
  insights: Array<{
    id: string;
    date: string;
    conclusion: string;
    type: 'strength' | 'improvement' | 'pattern';
  }>;
}

export function AIInsights({ insights }: AIInsightsProps) {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'strength':
        return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'improvement':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'pattern':
        return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
      default:
        return 'text-muted bg-white/5 border-white/10';
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
      <h2 className="text-lg font-semibold text-foreground mb-4">Recent AI Insights</h2>
      <div className="space-y-3">
        {insights.length === 0 ? (
          <p className="text-sm text-muted">No recent insights available. Complete a live session to see AI-generated conclusions.</p>
        ) : (
          insights.slice(0, 5).map((insight) => (
            <div
              key={insight.id}
              className={`rounded-lg border p-3 ${getTypeColor(insight.type)}`}
            >
              <div className="flex items-start justify-between">
                <p className="text-sm font-medium">{insight.conclusion}</p>
                <span className="text-xs text-muted ml-2">
                  {new Date(insight.date).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}