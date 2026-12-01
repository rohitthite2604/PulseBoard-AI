
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

import type { SentimentDistribution } from "../types/dashboard.types";

interface Props {
  data: SentimentDistribution;
}

const sentimentColors: Record<string, string> = {
  POSITIVE: "#16a34a",
  NEUTRAL: "#64748b",
  NEGATIVE: "#dc2626",
};

export default function SentimentChart({ data }: Props) {
  const chartData = data.distribution.map((item) => ({
    name: item.sentiment,
    value: item.count,
  }));

  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold">Sentiment Distribution</h2>
        <p className="text-sm text-muted-foreground">
          Breakdown of analyzed feedback by sentiment.
        </p>
      </div>

      {data.totalAnalyzed === 0 ? (
        <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
          No analyzed feedback available yet.
        </div>
      ) : (
        <>
          <div className="mb-2 text-sm text-muted-foreground">
            Total analyzed:{" "}
            <span className="font-semibold text-foreground">
              {data.totalAnalyzed}
            </span>
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={3}
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.name}
                    fill={sentimentColors[item.name] ?? "#6366f1"}
                  />
                ))}
              </Pie>

              <Tooltip formatter={(value) => [value, "Feedback"]} />
              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        </>
      )}
    </section>
  );
}
