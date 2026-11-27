import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCreateFeedback } from "../hooks/use-feedback";
import type {
  CreateFeedbackRequest,
  FeedbackSource,
} from "../types/feedback.types";

export default function CreateFeedbackPage() {
  const navigate = useNavigate();
  const createFeedback = useCreateFeedback();

  const [feedbackText, setFeedbackText] = useState("");
  const [source, setSource] = useState<FeedbackSource>("OTHER");
  const [customerIdentifier, setCustomerIdentifier] = useState("");
  const [feedbackDate, setFeedbackDate] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const request: CreateFeedbackRequest = {
      feedbackText: feedbackText.trim(),
      source,
      customerIdentifier: customerIdentifier.trim() || undefined,
      feedbackDate: feedbackDate || undefined,
    };

    createFeedback.mutate(request, {
      onSuccess: (created) => {
        navigate(`/feedback/${created.id}`);
      },
    });
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <div>
        <Link to="/feedback" className="text-sm text-muted-foreground">
          ← Back to feedback
        </Link>
        <h1 className="mt-3 text-2xl font-semibold">Add Feedback</h1>
        <p className="text-sm text-muted-foreground">
          Add a customer feedback record for later analysis.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="feedbackText" className="text-sm font-medium">
            Feedback text *
          </label>
          <textarea
            id="feedbackText"
            required
            minLength={1}
            maxLength={10000}
            rows={6}
            value={feedbackText}
            onChange={(event) => setFeedbackText(event.target.value)}
            className="w-full rounded-md border p-3"
            placeholder="Enter the customer's feedback..."
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="source" className="text-sm font-medium">
            Source *
          </label>
          <select
            id="source"
            value={source}
            onChange={(event) =>
              setSource(event.target.value as FeedbackSource)
            }
            className="w-full rounded-md border p-2"
          >
            <option value="SUPPORT">Support</option>
            <option value="SURVEY">Survey</option>
            <option value="REVIEW">Review</option>
            <option value="EMAIL">Email</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="customerIdentifier"
            className="text-sm font-medium"
          >
            Customer identifier
          </label>
          <input
            id="customerIdentifier"
            value={customerIdentifier}
            onChange={(event) =>
              setCustomerIdentifier(event.target.value)
            }
            className="w-full rounded-md border p-2"
            placeholder="Optional customer email or identifier"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="feedbackDate" className="text-sm font-medium">
            Feedback date
          </label>
          <input
            id="feedbackDate"
            type="date"
            value={feedbackDate}
            onChange={(event) => setFeedbackDate(event.target.value)}
            className="w-full rounded-md border p-2"
          />
        </div>

        {createFeedback.isError && (
          <p className="text-sm text-red-600">
            {(createFeedback.error as Error).message ||
              "Unable to create feedback."}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={
              createFeedback.isPending || !feedbackText.trim()
            }
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
          >
            {createFeedback.isPending ? "Saving..." : "Save Feedback"}
          </button>

          <Link
            to="/feedback"
            className="rounded-md border px-4 py-2"
          >
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}