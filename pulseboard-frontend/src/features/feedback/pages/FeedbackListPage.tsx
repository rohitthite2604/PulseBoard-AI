import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useFeedback } from "../hooks/use-feedback";
import type {
  AnalysisStatus,
  FeedbackSource,
} from "../types/feedback.types";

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

  const { data, isLoading, isFetching, isError, error } = useFeedback({
    page,
    size: 10,
    search: debouncedSearch || undefined,
    source: (source || undefined) as FeedbackSource | undefined,
    analysisStatus: (analysisStatus || undefined) as
        | AnalysisStatus
        | undefined,
    });

  {isLoading || isFetching ? (
    <p className="text-sm text-muted-foreground">
        Updating feedback...
    </p>
    ) : null}

  if (isError) {
    return (
      <p className="p-6 text-red-600">
        Failed to load feedback: {(error as Error).message}
      </p>
    );
  }

  return (
    <main className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Feedback</h1>
          <p className="text-sm text-muted-foreground">
            Manage and explore customer feedback.
          </p>
        </div>

        <Link
          to="/feedback/new"
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
        >
          Add Feedback
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search feedback..."
          className="rounded-md border px-3 py-2"
        />

        <select
          value={source}
          onChange={(event) => {
            setSource(event.target.value);
            setPage(0);
          }}
          className="rounded-md border px-3 py-2"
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
          className="rounded-md border px-3 py-2"
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="COMPLETED">Completed</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Feedback</th>
              <th className="p-3">Source</th>
              <th className="p-3">Sentiment</th>
              <th className="p-3">Category</th>
              <th className="p-3">Urgency</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {data?.content.map((feedback) => (
              <tr key={feedback.id} className="border-t">
                <td className="max-w-md p-3">
                  <Link
                    to={`/feedback/${feedback.id}`}
                    className="font-medium hover:underline"
                  >
                    {feedback.feedbackText.length > 100
                      ? `${feedback.feedbackText.slice(0, 100)}...`
                      : feedback.feedbackText}
                  </Link>
                </td>
                <td className="p-3">{feedback.source}</td>
                <td className="p-3">
                  {feedback.sentiment ?? "—"}
                </td>
                <td className="p-3">
                  {feedback.category ?? "—"}
                </td>
                <td className="p-3">
                  {feedback.urgency ?? "—"}
                </td>
                <td className="p-3">
                  {feedback.analysisStatus}
                </td>
              </tr>
            ))}

            {data?.content.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center">
                  No feedback found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {data?.totalElements ?? 0} feedback records
        </p>

        <div className="flex items-center gap-3">
          <button
            disabled={page === 0}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-md border px-3 py-2 disabled:opacity-50"
          >
            Previous
          </button>

          <span className="text-sm">
            Page {data ? data.page + 1 : 1} of {data?.totalPages ?? 1}
          </span>

          <button
            disabled={!data || data.last}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-md border px-3 py-2 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </main>
  );
}