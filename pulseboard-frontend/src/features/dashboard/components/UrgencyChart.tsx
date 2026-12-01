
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
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold">Urgency Distribution</h2>
        <p className="text-sm text-muted-foreground">
          Feedback grouped by urgency level.
        </p>
      </div>

      {totalUrgency === 0 ? (
        <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
          No urgency data available yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis dataKey="urgency" tick={{ fontSize: 12 }} />

            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 12 }}
            />

            <Tooltip />

            <Bar dataKey="count" name="Feedback" radius={[5, 5, 0, 0]}>
              {chartData.map((item) => (
                <Cell
                  key={item.urgency}
                  fill={urgencyColors[item.urgency] ?? "#6366f1"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}
