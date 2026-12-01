
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { CategoryDistribution } from "../types/dashboard.types";

interface Props {
  data: CategoryDistribution;
}

export default function CategoryChart({ data }: Props) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold">Feedback by Category</h2>
        <p className="text-sm text-muted-foreground">
          Most common topics in customer feedback.
        </p>
      </div>

      {data.distribution.length === 0 ? (
        <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
          No category data available yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={data.distribution}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />

            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fontSize: 12 }}
            />

            <YAxis
              type="category"
              dataKey="category"
              width={130}
              tick={{ fontSize: 11 }}
            />

            <Tooltip />

            <Bar
              dataKey="count"
              name="Feedback"
              fill="#6366f1"
              radius={[0, 5, 5, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}
