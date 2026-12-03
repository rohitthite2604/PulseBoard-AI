
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

import { PieChart as PieChartIcon } from "lucide-react";

import type { SentimentDistribution } from "../types/dashboard.types";

interface Props {
  data: SentimentDistribution;
}

const sentimentColors: Record<string, string> = {
  POSITIVE: "#16a34a",
  NEUTRAL: "#64748b",
  NEGATIVE: "#dc2626",
};

const formatSentiment = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase();

export default function SentimentChart({ data }: Props) {
  const chartData = data.distribution
    .filter((item) => item.count > 0)
    .map((item) => ({
      name: item.sentiment,
      value: item.count,
    }));

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Sentiment Distribution
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Breakdown of analyzed feedback by sentiment.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
          <PieChartIcon className="h-5 w-5 text-indigo-600" />
        </div>
      </div>

      {/* Total Analyzed */}
      <div className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
        <span className="text-xs font-medium text-slate-500">
          Total analyzed
        </span>
        <span className="text-sm font-semibold tabular-nums text-slate-900">
          {data.totalAnalyzed.toLocaleString()}
        </span>
      </div>

      {/* Chart */}
      {data.totalAnalyzed === 0 || chartData.length === 0 ? (
        <div className="flex h-[280px] flex-col items-center justify-center gap-2">
          <PieChartIcon className="h-9 w-9 text-slate-300" />
          <p className="text-sm font-medium text-slate-600">
            No sentiment data available
          </p>
          <p className="text-xs text-slate-400">
            Analyze feedback to see sentiment distribution.
          </p>
        </div>
      ) : (
        <div className="mt-2 h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="44%"
                innerRadius={70}
                outerRadius={105}
                paddingAngle={3}
                stroke="#ffffff"
                strokeWidth={3}
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.name}
                    fill={sentimentColors[item.name] ?? "#6366f1"}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value) => [value, "Feedback"]}
                labelFormatter={(label) =>
                  formatSentiment(String(label))
                }
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                  fontSize: "12px",
                }}
              />

              <Legend
                verticalAlign="bottom"
                align="center"
                iconType="circle"
                iconSize={9}
                formatter={(value) => (
                  <span className="text-xs font-medium text-slate-600">
                    {formatSentiment(String(value))}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
