
import { Link } from "react-router-dom";
import { ArrowRight, Repeat2, Layers3 } from "lucide-react";

import type { DashboardPatternsResponse } from "../types/dashboard.types";

interface Props {
  data: DashboardPatternsResponse;
}

export default function RecurringIssuesPreview({ data }: Props) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Recurring Issues
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Common themes identified from customer feedback.
          </p>
        </div>

        <Link
          to="/recurring-issues"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Pattern List */}
      {data.content.length === 0 ? (
        <div className="flex min-h-[250px] flex-col items-center justify-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <Layers3 className="h-6 w-6 text-slate-400" />
          </div>

          <p className="text-sm font-medium text-slate-700">
            No recurring issues yet
          </p>

          <p className="text-center text-xs text-slate-500">
            Patterns will appear when enough related feedback is analyzed.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {data.content.map((pattern) => (
            <Link
              key={pattern.id}
              to={`/recurring-issues/${pattern.id}`}
              className="group block rounded-lg border border-slate-200 p-4 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50/30 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50">
                    <Repeat2 className="h-4 w-4 text-violet-600" />
                  </div>

                  <h3 className="truncate text-sm font-semibold text-slate-800 transition-colors group-hover:text-indigo-700">
                    {pattern.category}
                  </h3>
                </div>

                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                  {pattern.feedbackCount.toLocaleString()} feedback
                </span>
              </div>

              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-500">
                {pattern.summary}
              </p>

              <div className="mt-3 flex items-center justify-end">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 opacity-0 transition-opacity group-hover:opacity-100">
                  View details
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
