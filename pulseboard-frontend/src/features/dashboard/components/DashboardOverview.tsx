import type { DashboardOverview as DashboardOverviewType } from "../types/dashboard.types";

interface Props {
  data: DashboardOverviewType;
}

export default function DashboardOverview({ data }: Props) {
  const metrics = [
    {
      label: "Total Feedback",
      value: data.totalFeedback,
      description: "All feedback records",
    },
    {
      label: "Analyzed",
      value: data.analyzedFeedback,
      description: "Successfully analyzed",
    },
    {
      label: "Pending",
      value: data.pendingFeedback,
      description: "Awaiting analysis",
    },
    {
      label: "Failed",
      value: data.failedFeedback,
      description: "Analysis failed",
    },
    {
      label: "Positive",
      value: data.positiveFeedback,
      description: "Positive sentiment",
    },
    {
      label: "Neutral",
      value: data.neutralFeedback,
      description: "Neutral sentiment",
    },
    {
      label: "Negative",
      value: data.negativeFeedback,
      description: "Negative sentiment",
    },
    {
      label: "Recurring Issues",
      value: data.totalRecurringPatterns,
      description: "Identified patterns",
    },
    {
      label: "Recommendations",
      value: data.totalRecommendations,
      description: "Generated recommendations",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-xl border bg-card p-5 shadow-sm"
        >
          <p className="text-sm font-medium text-muted-foreground">
            {metric.label}
          </p>

          <p className="mt-2 text-3xl font-semibold tracking-tight">
            {metric.value.toLocaleString()}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {metric.description}
          </p>
        </div>
      ))}
    </div>
  );
}
