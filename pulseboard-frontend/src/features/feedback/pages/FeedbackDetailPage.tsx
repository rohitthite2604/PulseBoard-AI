
import { Link, useParams } from "react-router-dom";
import { useFeedbackDetail } from "../hooks/use-feedback";

function getStatusStyles(status: string) {
  switch (status.toUpperCase()) {
    case "COMPLETED":
      return "bg-green-50 text-green-700 border-green-200";
    case "FAILED":
      return "bg-red-50 text-red-700 border-red-200";
    case "PENDING":
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

function getSentimentStyles(sentiment: string) {
  switch (sentiment.toUpperCase()) {
    case "POSITIVE":
      return "bg-green-50 text-green-700";
    case "NEGATIVE":
      return "bg-red-50 text-red-700";
    case "NEUTRAL":
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function getUrgencyStyles(urgency: string) {
  switch (urgency.toUpperCase()) {
    case "HIGH":
      return "bg-red-50 text-red-700";
    case "MEDIUM":
      return "bg-amber-50 text-amber-700";
    case "LOW":
    default:
      return "bg-green-50 text-green-700";
  }
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

export default function FeedbackDetailPage() {
  const { id } = useParams();
  const feedbackId = Number(id);

  const { data, isLoading, isError, error } =
    useFeedbackDetail(feedbackId);

  if (!Number.isInteger(feedbackId) || feedbackId <= 0) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          Invalid feedback ID.
        </div>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="mx-auto max-w-5xl space-y-5 p-6">
        <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
        <div className="h-48 animate-pulse rounded-xl border bg-slate-100" />
        <div className="h-36 animate-pulse rounded-xl border bg-slate-100" />
      </main>
    );
  }

  if (isError) {
    return (
      <main className="mx-auto max-w-5xl space-y-5 p-6">
        <Link
          to="/feedback"
          className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          ← Back to feedback
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-red-800">
            Failed to load feedback
          </h2>
          <p className="mt-1 text-sm text-red-700">
            {(error as Error).message}
          </p>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto max-w-5xl space-y-5 p-6">
        <Link
          to="/feedback"
          className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          ← Back to feedback
        </Link>

        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="font-semibold text-slate-800">
            Feedback not found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            This feedback record may no longer exist.
          </p>
        </div>
      </main>
    );
  }

  const status = data.analysisMetadata.status;

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      {/* Page Header */}
      <div className="space-y-4">
        <Link
          to="/feedback"
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 transition hover:text-indigo-700"
        >
          <span aria-hidden="true">←</span>
          Back to feedback
        </Link>

        <div>
          <p className="text-sm font-medium text-slate-500">
            Feedback #{data.id}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Feedback Details
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review the original customer feedback and its AI analysis.
          </p>
        </div>
      </div>

      {/* Customer Feedback */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
          <h2 className="font-semibold text-slate-900">
            Customer Feedback
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Original feedback submitted by the customer.
          </p>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <p className="whitespace-pre-wrap text-base leading-7 text-slate-800">
            {data.feedbackText}
          </p>

          <div className="grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem label="Source" value={data.source} />

            <DetailItem
              label="Customer"
              value={data.customerIdentifier ?? "Not provided"}
            />

            <DetailItem
              label="Feedback Date"
              value={data.feedbackDate ?? "Not provided"}
            />

            <DetailItem
              label="Created At"
              value={new Date(data.createdAt).toLocaleString()}
            />
          </div>
        </div>
      </section>

      {/* Analysis Status */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">
              Analysis Status
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Current processing information for this feedback.
            </p>
          </div>

          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyles(status)}`}
          >
            {status}
          </span>
        </div>

        <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <DetailItem
            label="Analysis Attempts"
            value={String(data.analysisMetadata.attemptCount)}
          />

          <DetailItem
            label="Last Attempt"
            value={
              data.analysisMetadata.lastAttemptAt
                ? new Date(
                    data.analysisMetadata.lastAttemptAt
                  ).toLocaleString()
                : "Not attempted yet"
            }
          />
        </div>

        {status === "FAILED" && data.analysisMetadata.lastError && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-800">
              Analysis Error
            </p>
            <p className="mt-1 break-words text-sm text-red-700">
              {data.analysisMetadata.lastError}
            </p>
          </div>
        )}

        {status === "PENDING" && (
          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm text-amber-800">
              This feedback has not been analyzed yet. AI analysis results
              will appear here after processing.
            </p>
          </div>
        )}
      </section>

      {/* AI Analysis */}
      {data.analysis ? (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
            <h2 className="font-semibold text-slate-900">
              AI Analysis
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Structured insights extracted from the customer feedback.
            </p>
          </div>

          <div className="space-y-6 p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Sentiment
                </p>
                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${getSentimentStyles(data.analysis.sentiment)}`}
                >
                  {data.analysis.sentiment}
                </span>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Category
                </p>
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  {data.analysis.category}
                </p>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Urgency
                </p>
                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${getUrgencyStyles(data.analysis.urgency)}`}
                >
                  {data.analysis.urgency}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-5">
              <h3 className="font-semibold text-slate-900">
                AI-Generated Summary
              </h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {data.analysis.summary}
              </p>
            </div>
          </div>
        </section>
      ) : status === "FAILED" ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h2 className="font-semibold text-slate-800">
            Analysis Unavailable
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            AI analysis could not be completed for this feedback.
          </p>
        </section>
      ) : null}
    </main>
  );
}
