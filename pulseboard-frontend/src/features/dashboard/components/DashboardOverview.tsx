
import {
  MessageSquare,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ThumbsUp,
  MinusCircle,
  ThumbsDown,
  Repeat2,
  Lightbulb,
  type LucideIcon,
} from "lucide-react";

import type { DashboardOverview as DashboardOverviewType } from "../types/dashboard.types";

interface Props {
  data: DashboardOverviewType;
}

interface Metric {
  label: string;
  value: number;
  description: string;
  icon: LucideIcon;
  iconColor: string;
  iconBackground: string;
}

function MetricCard({
  metric,
  compact = false,
}: {
  metric: Metric;
  compact?: boolean;
}) {
  const Icon = metric.icon;

  return (
    <div className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-600">
            {metric.label}
          </p>

          <p
            className={`mt-3 font-semibold tracking-tight text-slate-900 ${
              compact ? "text-2xl" : "text-3xl"
            }`}
          >
            {metric.value.toLocaleString()}
          </p>
        </div>

        <div
          className={`flex shrink-0 items-center justify-center rounded-lg ${metric.iconBackground} ${
            compact ? "h-9 w-9" : "h-10 w-10"
          }`}
        >
          <Icon
            className={`${metric.iconColor} ${
              compact ? "h-[18px] w-[18px]" : "h-5 w-5"
            }`}
            aria-hidden="true"
          />
        </div>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        {metric.description}
      </p>
    </div>
  );
}

export default function DashboardOverview({ data }: Props) {
  const primaryMetrics: Metric[] = [
    {
      label: "Total Feedback",
      value: data.totalFeedback,
      description: "All feedback records",
      icon: MessageSquare,
      iconColor: "text-indigo-600",
      iconBackground: "bg-indigo-50",
    },
    {
      label: "Analyzed",
      value: data.analyzedFeedback,
      description: "Successfully analyzed",
      icon: CheckCircle2,
      iconColor: "text-emerald-600",
      iconBackground: "bg-emerald-50",
    },
    {
      label: "Pending",
      value: data.pendingFeedback,
      description: "Awaiting analysis",
      icon: Clock3,
      iconColor: "text-amber-600",
      iconBackground: "bg-amber-50",
    },
    {
      label: "Failed",
      value: data.failedFeedback,
      description: "Analysis failed",
      icon: AlertCircle,
      iconColor: "text-rose-600",
      iconBackground: "bg-rose-50",
    },
  ];

  const sentimentMetrics: Metric[] = [
    {
      label: "Positive",
      value: data.positiveFeedback,
      description: "Positive sentiment",
      icon: ThumbsUp,
      iconColor: "text-emerald-600",
      iconBackground: "bg-emerald-50",
    },
    {
      label: "Neutral",
      value: data.neutralFeedback,
      description: "Neutral sentiment",
      icon: MinusCircle,
      iconColor: "text-slate-600",
      iconBackground: "bg-slate-100",
    },
    {
      label: "Negative",
      value: data.negativeFeedback,
      description: "Negative sentiment",
      icon: ThumbsDown,
      iconColor: "text-rose-600",
      iconBackground: "bg-rose-50",
    },
  ];

  const intelligenceMetrics: Metric[] = [
    {
      label: "Recurring Issues",
      value: data.totalRecurringPatterns,
      description: "Identified patterns",
      icon: Repeat2,
      iconColor: "text-violet-600",
      iconBackground: "bg-violet-50",
    },
    {
      label: "Recommendations",
      value: data.totalRecommendations,
      description: "Generated recommendations",
      icon: Lightbulb,
      iconColor: "text-amber-600",
      iconBackground: "bg-amber-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Primary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryMetrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </div>

      {/* Customer Sentiment */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-700">
          Customer Sentiment
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {sentimentMetrics.map((metric) => (
            <MetricCard
              key={metric.label}
              metric={metric}
              compact
            />
          ))}
        </div>
      </section>

      {/* Product Intelligence */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-700">
          Product Intelligence
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {intelligenceMetrics.map((metric) => (
            <MetricCard
              key={metric.label}
              metric={metric}
              compact
            />
          ))}
        </div>
      </section>
    </div>
  );
}
