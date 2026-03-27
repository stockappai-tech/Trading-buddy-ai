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
    <div className="rounded-3xl border border-border bg-panelElevated p-5 shadow-panel min-w-0">
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">{label}</p>
      <p className={`mt-4 text-2xl sm:text-3xl font-semibold truncate ${toneClasses[tone]}`}>{value}</p>
      <p className="mt-2 text-sm text-muted truncate">{hint}</p>
    </div>
  );
}
