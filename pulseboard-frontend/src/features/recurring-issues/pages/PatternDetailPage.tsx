
import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import {
  usePatternDetail,
  usePatternFeedback,
  usePatternRecommendations,
} from "../hooks/use-patterns";

const PAGE_SIZE = 10;

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString();
}

function sentimentClass(sentiment: string) {
  switch (sentiment.toUpperCase()) {
    case "POSITIVE":
      return "bg-green-50 text-green-700";
    case "NEGATIVE":
      return "bg-red-50 text-red-700";
    case "NEUTRAL":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

function urgencyClass(urgency: string) {
  switch (urgency.toUpperCase()) {
    case "HIGH":
      return "bg-red-50 text-red-700";
    case "MEDIUM":
      return "bg-amber-50 text-amber-700";
    case "LOW":
      return "bg-green-50 text-green-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

export default function PatternDetailPage() {
  const { patternId: patternIdParam } = useParams<{ patternId: string }>();
  const patternId = Number(patternIdParam);

  const [page, setPage] = useState(0);

  const isValidId =
    Number.isInteger(patternId) && patternId > 0;

  const patternQuery = usePatternDetail(
    isValidId ? patternId : 0
  );

  const feedbackQuery = usePatternFeedback(
    isValidId ? patternId : 0,
    { page, size: PAGE_SIZE }
  );

  const recommendationsQuery = usePatternRecommendations(
    isValidId ? patternId : 0
  );

  if (!isValidId) {
    return <Navigate to="/recurring-issues" replace />;
  }

  if (patternQuery.isLoading) {
    return (
      <div className="p-6 text-sm text-gray-500">
        Loading recurring issue...
      </div>
    );
  }

  if (patternQuery.isError || !patternQuery.data) {
    return (
      <div className="space-y-4 p-6">
        <Link
          to="/recurring-issues"
          className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          ← Back to recurring issues
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-red-800">
            Unable to load this recurring issue
          </h2>
          <p className="mt-1 text-sm text-red-700">
            The pattern may not exist anymore, or the server could not
            retrieve it. Please return to the recurring issues list and try again.
          </p>
          <button
            onClick={() => patternQuery.refetch()}
            className="mt-3 rounded-lg bg-white px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200 hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const pattern = patternQuery.data;
  const feedback = feedbackQuery.data?.content ?? [];
  const totalPages = feedbackQuery.data?.totalPages ?? 0;
  const recommendations =
    recommendationsQuery.data?.recommendations ?? [];

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Back navigation */}
      <Link
        to="/recurring-issues"
        className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to recurring issues
      </Link>

      {/* Pattern overview */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            {pattern.category}
          </span>

          <span className="text-sm text-gray-500">
            {pattern.feedbackCount} feedback records
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-semibold text-gray-900">
          {pattern.category}
        </h1>

        <p className="mt-3 text-sm leading-7 text-gray-700">
          {pattern.summary}
        </p>

        <div className="mt-5 border-t border-gray-100 pt-4 text-xs text-gray-500">
          Last updated: {formatDate(pattern.updatedAt)}
        </div>
      </section>

      {/* Recommendations */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Recommended Actions
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Suggested actions based on feedback associated with this pattern.
          </p>
        </div>

        {recommendationsQuery.isLoading && (
          <p className="text-sm text-gray-500">
            Loading recommendations...
          </p>
        )}

        {recommendationsQuery.isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Could not load recommendations. You can try refreshing the page.
            <button
              onClick={() => recommendationsQuery.refetch()}
              className="ml-2 font-medium underline"
            >
              Retry
            </button>
          </div>
        )}

        {!recommendationsQuery.isLoading &&
          !recommendationsQuery.isError &&
          recommendations.length === 0 && (
            <div className="rounded-xl border border-dashed border-gray-300 p-5 text-sm text-gray-500">
              No recommendations are available for this pattern yet.
            </div>
          )}

        {recommendations.length > 0 && (
          <div className="space-y-3">
            {recommendations.map((recommendation, index) => (
              <article
                key={recommendation.id}
                className="flex gap-4 rounded-xl border border-gray-200 bg-white p-4"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700">
                  {index + 1}
                </span>

                <div className="min-w-0">
                  <p className="text-sm leading-6 text-gray-800">
                    {recommendation.recommendationText}
                  </p>
                  <p className="mt-2 text-xs text-gray-400">
                    Created {formatDate(recommendation.createdAt)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Related feedback */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Related Feedback
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Customer feedback records grouped under this recurring issue.
          </p>
        </div>

        {feedbackQuery.isLoading && (
          <p className="text-sm text-gray-500">
            Loading related feedback...
          </p>
        )}

        {feedbackQuery.isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Could not load related feedback.
            <button
              onClick={() => feedbackQuery.refetch()}
              className="ml-2 font-medium underline"
            >
              Retry
            </button>
          </div>
        )}

        {!feedbackQuery.isLoading &&
          !feedbackQuery.isError &&
          feedback.length === 0 && (
            <div className="rounded-xl border border-dashed border-gray-300 p-5 text-sm text-gray-500">
              No related feedback records found.
            </div>
          )}

        {feedback.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="divide-y divide-gray-100">
              {feedback.map((item) => (
                <article key={item.feedbackId} className="p-4">
                  <p className="text-sm leading-6 text-gray-800">
                    {item.feedbackText}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${sentimentClass(item.sentiment)}`}
                    >
                      {item.sentiment}
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${urgencyClass(item.urgency)}`}
                    >
                      {item.urgency} urgency
                    </span>

                    <span className="text-xs text-gray-400">
                      {formatDate(item.feedbackDate)}
                    </span>

                    <Link
                      to={`/feedback/${item.feedbackId}`}
                      className="ml-auto text-xs font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      View feedback →
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Feedback pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
                <span className="text-sm text-gray-500">
                  Page {page + 1} of {totalPages}
                </span>

                <div className="flex gap-2">
                  <button
                    disabled={page === 0}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
