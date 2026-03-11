type DashboardStatCardProps = {
  label: string;
  value: string;
  hint: string;
  tone?: "neutral" | "positive" | "negative";
};

const toneClasses = {
  neutral: "text-foreground",
  positive: "text-chartPositive",
  negative: "text-chartNegative"
};

export function DashboardStatCard({
  label,
  value,
  hint,
  tone = "neutral"
}: DashboardStatCardProps) {
  return (
    <div className="rounded-3xl border border-border bg-panelElevated p-5 shadow-panel">
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">{label}</p>
      <p className={`mt-4 text-3xl font-semibold ${toneClasses[tone]}`}>{value}</p>
      <p className="mt-2 text-sm text-muted">{hint}</p>
    </div>
  );
}
