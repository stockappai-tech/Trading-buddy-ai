"use client";

import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';

interface PerformanceChartProps {
  data: Array<{
    date: string;
    pnl: number;
    winRate: number;
    totalTrades: number;
  }>;
}

export function PerformanceChart({ data }: PerformanceChartProps) {
  // Calculate cumulative P&L
  const dataWithCumulative = data.map((item, index) => ({
    ...item,
    cumulativePnl: data.slice(0, index + 1).reduce((sum, d) => sum + d.pnl, 0)
  }));

  const stats = {
    totalPnl: dataWithCumulative[dataWithCumulative.length - 1]?.cumulativePnl || 0,
    avgDailyPnl: data.length > 0 ? Math.round(data.reduce((sum, d) => sum + d.pnl, 0) / data.length) : 0,
    avgWinRate: data.length > 0 ? Math.round(data.reduce((sum, d) => sum + d.winRate, 0) / data.length) : 0,
    bestDay: Math.max(...data.map(d => d.pnl), 0),
    worstDay: Math.min(...data.map(d => d.pnl), 0)
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-border bg-panelElevated p-6 shadow-panel">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Performance Over Time</h2>
            <p className="text-sm text-muted mt-1">Daily P&L and cumulative growth</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-foreground">${stats.totalPnl.toLocaleString()}</p>
            <p className={`text-sm ${stats.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {stats.totalPnl >= 0 ? '+' : ''}{stats.totalPnl.toLocaleString()}
            </p>
          </div>
        </div>
        
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={dataWithCumulative} margin={{ top: 5, right: 30, left: -20, bottom: 40 }}>
              <defs>
                <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPnlPositive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0.3} />
                </linearGradient>
                <linearGradient id="colorPnlNegative" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0.8} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              
              <XAxis
                dataKey="date"
                stroke="hsl(var(--muted))"
                tick={{ fill: 'hsl(var(--muted))', fontSize: 11 }}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              
              <YAxis 
                yAxisId="left"
                stroke="hsl(var(--muted))"
                tick={{ fill: 'hsl(var(--muted))', fontSize: 11 }}
                tickFormatter={(value) => `$${value}`}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                stroke="hsl(var(--muted))"
                tick={{ fill: 'hsl(var(--muted))', fontSize: 11 }}
                tickFormatter={(value) => `${value}%`}
              />
              
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const dateStr = new Date(label).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  });
                  return (
                    <div style={{
                      backgroundColor: 'hsl(var(--panelElevated))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      fontSize: '13px',
                      lineHeight: '1.6',
                    }}>
                      <p style={{ color: 'hsl(var(--muted))', marginBottom: '6px', fontWeight: 500 }}>{dateStr}</p>
                      {payload.map((entry) => {
                        const val = Number(entry.value);
                        let display: string;
                        if (entry.name === 'Win Rate %') {
                          display = `${val.toFixed(1)}%`;
                        } else if (entry.name === 'Trades') {
                          display = String(val);
                        } else {
                          display = `$${val.toFixed(2)}`;
                        }
                        return (
                          <div key={entry.name} style={{ display: 'flex', justifyContent: 'space-between', gap: '24px' }}>
                            <span style={{ color: String(entry.color), fontWeight: 500 }}>
                              {entry.name}
                            </span>
                            <span style={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}>
                              {display}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                }}
              />
              
              <Legend 
                wrapperStyle={{ paddingTop: '20px', color: 'hsl(var(--muted))' }}
                iconType="line"
                formatter={(value) => <span style={{ color: 'hsl(var(--muted))' }}>{value}</span>}
              />

              <ReferenceLine 
                yAxisId="left"
                y={0} 
                stroke="hsl(var(--border))" 
                strokeDasharray="5 5"
              />

              {/* Daily P&L Bars */}
              <Bar
                yAxisId="left"
                dataKey="pnl"
                fill="url(#colorPnlPositive)"
                radius={8}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                shape={(props: any) => {
                  const { x, y, width, height, payload } = props;
                  const isPositive = payload.pnl >= 0;
                  return (
                    <rect
                      x={x}
                      y={isPositive ? y : y + (height - height * Math.abs(payload.pnl) / Math.max(...dataWithCumulative.map(d => Math.abs(d.pnl))))}
                      width={width}
                      height={height * Math.abs(payload.pnl) / Math.max(...dataWithCumulative.map(d => Math.abs(d.pnl)), 1)}
                      fill={isPositive ? '#10b981' : '#ef4444'}
                      opacity={0.6}
                      rx={4}
                      ry={4}
                    />
                  );
                }}
                name="Daily P&L"
              />

              {/* Cumulative P&L Line */}
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="cumulativePnl"
                stroke="hsl(var(--accent))"
                strokeWidth={3}
                dot={{ fill: 'hsl(var(--accent))', stroke: 'hsl(var(--accent))', r: 4, strokeWidth: 2 }}
                activeDot={{ r: 6, stroke: 'hsl(var(--accent))', fill: 'hsl(var(--accent))' }}
                name="Cumulative P&L"
              />

              {/* Win Rate Line */}
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="winRate"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={{ fill: '#8b5cf6', stroke: '#8b5cf6', r: 3 }}
                activeDot={{ r: 5, stroke: '#8b5cf6', fill: '#8b5cf6' }}
                strokeDasharray="5 5"
                name="Win Rate %"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-border bg-panelElevated p-4 min-w-0">
          <p className="text-xs text-muted uppercase tracking-wider mb-2">Total Return</p>
          <p className={`text-lg sm:text-xl font-bold truncate ${stats.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            ${stats.totalPnl.toLocaleString()}
          </p>
        </div>
        
        <div className="rounded-2xl border border-border bg-panelElevated p-4 min-w-0">
          <p className="text-xs text-muted uppercase tracking-wider mb-2">Daily Avg</p>
          <p className={`text-lg sm:text-xl font-bold truncate ${stats.avgDailyPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            ${stats.avgDailyPnl.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-panelElevated p-4 min-w-0">
          <p className="text-xs text-muted uppercase tracking-wider mb-2">Best Day</p>
          <p className="text-lg sm:text-xl font-bold text-green-500 truncate">
            +${stats.bestDay.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-panelElevated p-4 min-w-0">
          <p className="text-xs text-muted uppercase tracking-wider mb-2">Worst Day</p>
          <p className="text-lg sm:text-xl font-bold text-red-500 truncate">
            ${stats.worstDay.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}