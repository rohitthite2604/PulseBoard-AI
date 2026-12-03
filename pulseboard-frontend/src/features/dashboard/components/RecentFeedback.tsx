
import { Link } from "react-router-dom";
import {
  MessageSquare,
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
  MinusCircle,
} from "lucide-react";

import type { RecentFeedbackResponse } from "../types/dashboard.types";

interface Props {
  data: RecentFeedbackResponse;
}

const sentimentStyles: Record<string, string> = {
  POSITIVE: "bg-emerald-50 text-emerald-700",
  NEUTRAL: "bg-slate-100 text-slate-700",
  NEGATIVE: "bg-rose-50 text-rose-700",
};

const urgencyStyles: Record<string, string> = {
  LOW: "bg-emerald-50 text-emerald-700",
  MEDIUM: "bg-amber-50 text-amber-700",
  HIGH: "bg-rose-50 text-rose-700",
};

function formatLabel(value: string) {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function SentimentIcon({ sentiment }: { sentiment: string | null }) {
  const className = "h-3.5 w-3.5";

  switch (sentiment) {
    case "POSITIVE":
      return <ThumbsUp className={className} />;
    case "NEGATIVE":
      return <ThumbsDown className={className} />;
    case "NEUTRAL":
      return <MinusCircle className={className} />;
    default:
      return null;
  }
}

export default function RecentFeedback({ data }: Props) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Recent Feedback
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Latest customer feedback received.
          </p>
        </div>

        <Link
          to="/feedback"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Feedback List */}
      {data.content.length === 0 ? (
        <div className="flex min-h-[250px] flex-col items-center justify-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <MessageSquare className="h-6 w-6 text-slate-400" />
          </div>

          <p className="text-sm font-medium text-slate-700">
            No feedback yet
          </p>

          <p className="text-xs text-slate-500">
            Customer feedback will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-5 divide-y divide-slate-100">
          {data.content.map((feedback) => (
            <div
              key={feedback.feedbackId}
              className="flex gap-3 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
                <MessageSquare className="h-4 w-4 text-indigo-600" />
              </div>

              <div className="min-w-0 flex-1">
                <Link
                  to={`/feedback/${feedback.feedbackId}`}
                  className="block text-sm font-medium leading-relaxed text-slate-800 transition-colors hover:text-indigo-600"
                >
                  {feedback.feedbackText.length > 120
                    ? `${feedback.feedbackText.slice(0, 120)}...`
                    : feedback.feedbackText}
                </Link>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500">
                    {new Date(
                      `${feedback.feedbackDate}T00:00:00`
                    ).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>

                  <span className="text-slate-300">•</span>

                  {feedback.sentiment ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium ${
                        sentimentStyles[feedback.sentiment] ??
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <SentimentIcon sentiment={feedback.sentiment} />
                      {formatLabel(feedback.sentiment)}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">
                      Not analyzed
                    </span>
                  )}

                  {feedback.category && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span className="max-w-[140px] truncate text-xs text-slate-500">
                        {feedback.category}
                      </span>
                    </>
                  )}

                  {feedback.urgency && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span
                        className={`rounded-full px-2 py-1 text-[11px] font-medium ${
                          urgencyStyles[feedback.urgency] ??
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {formatLabel(feedback.urgency)} urgency
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
