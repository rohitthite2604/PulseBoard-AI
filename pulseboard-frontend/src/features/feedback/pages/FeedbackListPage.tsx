
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  ThumbsUp,
  ThumbsDown,
  MinusCircle,
  Clock3,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useFeedback } from "../hooks/use-feedback";
import type {
  AnalysisStatus,
  FeedbackSource,
} from "../types/feedback.types";

function getSentimentStyle(sentiment: string | null) {
  switch (sentiment) {
    case "POSITIVE":
      return "bg-green-50 text-green-700 ring-green-600/20";
    case "NEGATIVE":
      return "bg-red-50 text-red-700 ring-red-600/20";
    case "NEUTRAL":
      return "bg-slate-100 text-slate-700 ring-slate-500/20";
    default:
      return "bg-slate-50 text-slate-500 ring-slate-500/20";
  }
}

function getUrgencyStyle(urgency: string | null) {
  switch (urgency) {
    case "HIGH":
      return "bg-red-50 text-red-700 ring-red-600/20";
    case "MEDIUM":
      return "bg-amber-50 text-amber-700 ring-amber-600/20";
    case "LOW":
      return "bg-green-50 text-green-700 ring-green-600/20";
    default:
      return "bg-slate-50 text-slate-500 ring-slate-500/20";
  }
}

function getStatusStyle(status: string) {
  switch (status) {
    case "COMPLETED":
      return "bg-green-50 text-green-700";
    case "PENDING":
      return "bg-amber-50 text-amber-700";
    case "FAILED":
      return "bg-red-50 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function getSentimentIcon(sentiment: string | null) {
  switch (sentiment) {
    case "POSITIVE":
      return <ThumbsUp size={13} />;
    case "NEGATIVE":
      return <ThumbsDown size={13} />;
    case "NEUTRAL":
      return <MinusCircle size={13} />;
    default:
      return null;
  }
}

export default function FeedbackListPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("");
  const [analysisStatus, setAnalysisStatus] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(0);
    }, 400);

    return () => clearTimeout(timeoutId);
  }, [search]);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
  } = useFeedback({
    page,
    size: 10,
    search: debouncedSearch || undefined,
    source: (source || undefined) as FeedbackSource | undefined,
    analysisStatus: (analysisStatus || undefined) as
      | AnalysisStatus
      | undefined,
  });

  if (isError) {
    return (
      <main className="p-6 lg:p-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-2 text-red-700">
            <AlertCircle size={18} />
            <h2 className="font-semibold">Unable to load feedback</h2>
          </div>
          <p className="mt-2 text-sm text-red-600">
            {(error as Error).message}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1600px] space-y-6 p-6 lg:p-8">
      {/* Page actions */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Manage and explore customer feedback across all sources.
          </p>
        </div>

        <Link
          to="/feedback/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={17} />
          Add Feedback
        </Link>
      </section>

      {/* Search and filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/40">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search feedback..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={source}
              onChange={(event) => {
                setSource(event.target.value);
                setPage(0);
              }}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">All sources</option>
              <option value="SUPPORT">Support</option>
              <option value="SURVEY">Survey</option>
              <option value="REVIEW">Review</option>
              <option value="EMAIL">Email</option>
              <option value="OTHER">Other</option>
            </select>

            <select
              value={analysisStatus}
              onChange={(event) => {
                setAnalysisStatus(event.target.value);
                setPage(0);
              }}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        {isFetching && !isLoading && (
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
            <LoaderCircle size={14} className="animate-spin" />
            Updating feedback...
          </div>
        )}
      </section>

      {/* Feedback table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              All Feedback
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Customer feedback and its AI analysis.
            </p>
          </div>

          <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            {data?.totalElements ?? 0} records
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Feedback</th>
                <th className="px-4 py-3.5 font-semibold">Source</th>
                <th className="px-4 py-3.5 font-semibold">Sentiment</th>
                <th className="px-4 py-3.5 font-semibold">Category</th>
                <th className="px-4 py-3.5 font-semibold">Urgency</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-500">
                      <LoaderCircle
                        size={24}
                        className="animate-spin text-indigo-500"
                      />
                      <p className="text-sm">Loading feedback...</p>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {data?.content.map((feedback) => (
                    <tr
                      key={feedback.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="max-w-md px-5 py-4">
                        <Link
                          to={`/feedback/${feedback.id}`}
                          title={feedback.feedbackText}
                          className="block font-medium leading-5 text-slate-800 transition hover:text-indigo-600"
                        >
                          {feedback.feedbackText.length > 100
                            ? `${feedback.feedbackText.slice(0, 100)}...`
                            : feedback.feedbackText}
                        </Link>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                        {feedback.source}
                      </td>

                      <td className="px-4 py-4">
                        {feedback.sentiment ? (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getSentimentStyle(feedback.sentiment)}`}
                          >
                            {getSentimentIcon(feedback.sentiment)}
                            {feedback.sentiment}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="max-w-[180px] truncate px-4 py-4 text-slate-600">
                        {feedback.category ?? "—"}
                      </td>

                      <td className="px-4 py-4">
                        {feedback.urgency ? (
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getUrgencyStyle(feedback.urgency)}`}
                          >
                            {feedback.urgency}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(feedback.analysisStatus)}`}
                        >
                          {feedback.analysisStatus === "COMPLETED" && (
                            <CheckCircle2 size={13} />
                          )}
                          {feedback.analysisStatus === "PENDING" && (
                            <Clock3 size={13} />
                          )}
                          {feedback.analysisStatus === "FAILED" && (
                            <AlertCircle size={13} />
                          )}
                          {feedback.analysisStatus}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {data?.content.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-16 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="rounded-full bg-slate-100 p-3">
                            <MessageSquare
                              size={22}
                              className="text-slate-400"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">
                              No feedback found
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              Try changing your search or filters.
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Showing {data && data.content.length > 0
              ? page * 10 + 1
              : 0}
            {" "}to{" "}
            {data ? page * 10 + data.content.length : 0}
            {" "}of {data?.totalElements ?? 0} feedback records
          </p>

          <div className="flex items-center gap-3">
            <button
              disabled={page === 0 || isFetching}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="text-sm text-slate-600">
              Page {data ? data.page + 1 : 1} of {data?.totalPages ?? 1}
            </span>

            <button
              disabled={!data || data.last || isFetching}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
