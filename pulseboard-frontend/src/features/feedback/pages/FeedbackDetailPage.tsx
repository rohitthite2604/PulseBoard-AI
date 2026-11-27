import { Link, useParams } from "react-router-dom";
import { useFeedbackDetail } from "../hooks/use-feedback";

export default function FeedbackDetailPage() {
  const { id } = useParams();
  const feedbackId = Number(id);

  const { data, isLoading, isError, error } =
    useFeedbackDetail(feedbackId);

  if (!Number.isInteger(feedbackId) || feedbackId <= 0) {
    return <p className="p-6">Invalid feedback ID.</p>;
  }

  if (isLoading) {
    return <p className="p-6">Loading feedback details...</p>;
  }

  if (isError) {
    return (
      <p className="p-6 text-red-600">
        Failed to load feedback: {(error as Error).message}
      </p>
    );
  }

  if (!data) {
    return <p className="p-6">Feedback not found.</p>;
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <Link to="/feedback" className="text-sm text-muted-foreground">
        ← Back to feedback
      </Link>

      <div>
        <h1 className="text-2xl font-semibold">Feedback Details</h1>
        <p className="text-sm text-muted-foreground">
          Feedback #{data.id}
        </p>
      </div>

      <section className="space-y-3 rounded-lg border p-5">
        <h2 className="font-semibold">Customer Feedback</h2>
        <p className="whitespace-pre-wrap">{data.feedbackText}</p>

        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <p><strong>Source:</strong> {data.source}</p>
          <p>
            <strong>Customer:</strong>{" "}
            {data.customerIdentifier ?? "Not provided"}
          </p>
          <p>
            <strong>Feedback date:</strong>{" "}
            {data.feedbackDate ?? "Not provided"}
          </p>
          <p>
            <strong>Created:</strong>{" "}
            {new Date(data.createdAt).toLocaleString()}
          </p>
        </div>
      </section>

      <section className="space-y-3 rounded-lg border p-5">
        <h2 className="font-semibold">Analysis Status</h2>
        <p>{data.analysisMetadata.status}</p>
        <p className="text-sm">
          Attempts: {data.analysisMetadata.attemptCount}
        </p>

        {data.analysisMetadata.lastAttemptAt && (
          <p className="text-sm">
            Last attempt:{" "}
            {new Date(
              data.analysisMetadata.lastAttemptAt
            ).toLocaleString()}
          </p>
        )}

        {data.analysisMetadata.lastError && (
          <p className="text-sm text-red-600">
            {data.analysisMetadata.lastError}
          </p>
        )}
      </section>

      {data.analysis && (
        <section className="space-y-3 rounded-lg border p-5">
          <h2 className="font-semibold">AI Analysis</h2>

          <div className="grid gap-3 sm:grid-cols-3">
            <p>
              <strong>Sentiment:</strong>{" "}
              {data.analysis.sentiment}
            </p>
            <p>
              <strong>Category:</strong>{" "}
              {data.analysis.category}
            </p>
            <p>
              <strong>Urgency:</strong>{" "}
              {data.analysis.urgency}
            </p>
          </div>

          <div>
            <h3 className="font-medium">Summary</h3>
            <p className="text-sm">{data.analysis.summary}</p>
          </div>
        </section>
      )}
    </main>
  );
}