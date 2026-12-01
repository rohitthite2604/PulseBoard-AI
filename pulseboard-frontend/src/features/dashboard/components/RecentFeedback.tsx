
import { Link } from "react-router-dom";

import type { RecentFeedbackResponse } from "../types/dashboard.types";

interface Props {
  data: RecentFeedbackResponse;
}

export default function RecentFeedback({ data }: Props) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Recent Feedback</h2>
          <p className="text-sm text-muted-foreground">
            Latest customer feedback received.
          </p>
        </div>

        <Link
          to="/feedback"
          className="text-sm font-medium text-primary hover:underline"
        >
          View all
        </Link>
      </div>

      {data.content.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No feedback available yet.
        </p>
      ) : (
        <div className="divide-y">
          {data.content.map((feedback) => (
            <div
              key={feedback.feedbackId}
              className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0"
            >
              <Link
                to={`/feedback/${feedback.feedbackId}`}
                className="text-sm font-medium hover:text-primary hover:underline"
              >
                {feedback.feedbackText.length > 120
                  ? `${feedback.feedbackText.slice(0, 120)}...`
                  : feedback.feedbackText}
              </Link>

              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>
                  {new Date(
                    `${feedback.feedbackDate}T00:00:00`
                  ).toLocaleDateString()}
                </span>

                <span>•</span>

                <span>{feedback.sentiment ?? "Not analyzed"}</span>

                <span>•</span>

                <span>{feedback.category ?? "Uncategorized"}</span>

                <span>•</span>

                <span>{feedback.urgency ?? "—"}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
