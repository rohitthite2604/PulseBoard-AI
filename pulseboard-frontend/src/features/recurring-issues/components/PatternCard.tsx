
import { Link } from "react-router-dom";
import type { PatternResponse } from "../types/patterns.types";

interface PatternCardProps {
  pattern: PatternResponse;
}

export default function PatternCard({ pattern }: PatternCardProps) {
  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          {pattern.category}
        </span>

        <span className="text-sm text-gray-500">
          {pattern.feedbackCount} feedback records
        </span>
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-6 text-gray-700">
        {pattern.summary}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
        <span className="text-xs text-gray-400">
          Updated {new Date(pattern.updatedAt).toLocaleDateString()}
        </span>

        <Link
          to={`/recurring-issues/${pattern.id}`}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          View details →
        </Link>
      </div>
    </article>
  );
}
