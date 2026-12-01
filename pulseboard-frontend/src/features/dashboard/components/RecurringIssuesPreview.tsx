
import { Link } from "react-router-dom";

import type { DashboardPatternsResponse } from "../types/dashboard.types";

interface Props {
  data: DashboardPatternsResponse;
}

export default function RecurringIssuesPreview({ data }: Props) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Recurring Issues</h2>
          <p className="text-sm text-muted-foreground">
            Common themes identified from customer feedback.
          </p>
        </div>

        <div
        //   to="/recurring-issues"
          className="text-sm font-medium text-primary hover:underline"
        >
          View all
        </div>
      </div>

      {data.content.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No recurring issues identified yet.
        </p>
      ) : (
        <div className="space-y-4">
          {data.content.map((pattern) => (
            <div
              key={pattern.id}
            //   to={`/recurring-issues/${pattern.id}`}
              className="block rounded-lg border p-4 transition-colors hover:bg-muted/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">
                  {pattern.category}
                </h3>

                <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                  {pattern.feedbackCount} feedback records
                </span>
              </div>

              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                {pattern.summary}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
