
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Activity } from "lucide-react";

import type { UrgencyDistribution } from "../types/dashboard.types";

interface Props {
  data: UrgencyDistribution;
}

const urgencyOrder = ["LOW", "MEDIUM", "HIGH"];

const urgencyColors: Record<string, string> = {
  LOW: "#16a34a",
  MEDIUM: "#d97706",
  HIGH: "#dc2626",
};

const formatUrgency = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase();

export default function UrgencyChart({ data }: Props) {
  const chartData = [...data.distribution].sort(
    (a, b) =>
      urgencyOrder.indexOf(a.urgency) -
      urgencyOrder.indexOf(b.urgency)
  );

  const totalUrgency = chartData.reduce(
    (total, item) => total + item.count,
    0
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Urgency Distribution
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Feedback grouped by urgency level.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
          <Activity className="h-5 w-5 text-indigo-600" />
        </div>
      </div>

      {/* Total */}
      <div className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
        <span className="text-xs font-medium text-slate-500">
          Total analyzed
        </span>
        <span className="text-sm font-semibold tabular-nums text-slate-900">
          {totalUrgency.toLocaleString()}
        </span>
      </div>

      {/* Chart */}
      {totalUrgency === 0 ? (
        <div className="flex h-[260px] flex-col items-center justify-center gap-2">
          <Activity className="h-9 w-9 text-slate-300" />
          <p className="text-sm font-medium text-slate-600">
            No urgency data available
          </p>
          <p className="text-xs text-slate-400">
            Analyze feedback to see urgency levels.
          </p>
        </div>
      ) : (
        <div className="mt-3 h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
              barCategoryGap="35%"
            >
              <CartesianGrid
                stroke="#e2e8f0"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="urgency"
                tickFormatter={formatUrgency}
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                tickMargin={10}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                tickMargin={8}
              />

              <Tooltip
                formatter={(value) => [value, "Feedback"]}
                labelFormatter={(label) =>
                  formatUrgency(String(label))
                }
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                  fontSize: "12px",
                }}
                cursor={{ fill: "#f1f5f9" }}
              />

              <Bar
                dataKey="count"
                name="Feedback"
                radius={[6, 6, 0, 0]}
                maxBarSize={64}
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.urgency}
                    fill={urgencyColors[item.urgency] ?? "#6366f1"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
