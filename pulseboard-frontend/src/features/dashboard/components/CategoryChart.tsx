
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Tags } from "lucide-react";

import type { CategoryDistribution } from "../types/dashboard.types";

interface Props {
  data: CategoryDistribution;
}

export default function CategoryChart({ data }: Props) {
  const chartData = [...data.distribution].sort(
    (a, b) => a.count - b.count
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Feedback by Category
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Most common topics in customer feedback.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
          <Tags className="h-5 w-5 text-indigo-600" />
        </div>
      </div>

      {/* Chart */}
      {chartData.length === 0 ? (
        <div className="flex h-[300px] flex-col items-center justify-center gap-2">
          <Tags className="h-9 w-9 text-slate-300" />
          <p className="text-sm font-medium text-slate-600">
            No category data available
          </p>
          <p className="text-xs text-slate-400">
            Analyze feedback to see category breakdown.
          </p>
        </div>
      ) : (
        <div className="mt-5 h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
              barCategoryGap="25%"
            >
              <CartesianGrid
                stroke="#e2e8f0"
                strokeDasharray="3 3"
                horizontal={false}
                vertical
              />

              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                tickMargin={8}
              />

              <YAxis
                type="category"
                dataKey="category"
                width={135}
                tick={{ fontSize: 11, fill: "#475569" }}
                axisLine={false}
                tickLine={false}
                tickMargin={8}
              />

              <Tooltip
                formatter={(value) => [value, "Feedback"]}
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
                fill="#6366f1"
                radius={[0, 6, 6, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
