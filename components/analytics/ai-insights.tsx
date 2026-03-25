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
        return 'text-green-600 bg-green-50 border-green-200';
      case 'improvement':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'pattern':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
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