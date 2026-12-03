
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  LoaderCircle,
  MessageSquareText,
  AlertCircle,
  CalendarDays,
  UserRound,
} from "lucide-react";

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

  const inputClassName =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6 lg:p-8">
      {/* Page heading */}
      <section className="space-y-3">
        <Link
          to="/feedback"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={16} />
          Back to feedback
        </Link>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Add Feedback
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add a customer feedback record for later analysis.
          </p>
        </div>
      </section>

      {/* Feedback form */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40"
      >
        <div className="space-y-6 p-5 sm:p-7">
          {/* Feedback text */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="feedbackText"
                className="text-sm font-semibold text-slate-800"
              >
                Feedback text <span className="text-red-500">*</span>
              </label>

              <span className="text-xs text-slate-400">
                {feedbackText.length.toLocaleString()} / 10,000
              </span>
            </div>

            <div className="relative">
              <textarea
                id="feedbackText"
                required
                minLength={1}
                maxLength={10000}
                rows={7}
                value={feedbackText}
                onChange={(event) =>
                  setFeedbackText(event.target.value)
                }
                className={`${inputClassName} min-h-20 resize-y leading-6`}
                placeholder="Describe the customer's experience, issue, suggestion, or feedback..."
              />
            </div>

            <p className="text-xs text-slate-400">
              Include enough detail to help understand the customer's experience.
            </p>
          </div>

          {/* Source */}
          <div className="space-y-2">
            <label
              htmlFor="source"
              className="text-sm font-semibold text-slate-800"
            >
              Feedback source <span className="text-red-500">*</span>
            </label>

            <select
              id="source"
              value={source}
              onChange={(event) =>
                setSource(event.target.value as FeedbackSource)
              }
              className={inputClassName}
            >
              <option value="SUPPORT">Support</option>
              <option value="SURVEY">Survey</option>
              <option value="REVIEW">Review</option>
              <option value="EMAIL">Email</option>
              <option value="OTHER">Other</option>
            </select>

            <p className="text-xs text-slate-400">
              Choose where this feedback was received.
            </p>
          </div>

          {/* Optional fields */}
          <div className="border-t border-slate-100 pt-6">
            <div className="mb-5">
              <h2 className="text-sm font-semibold text-slate-800">
                Additional information
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                These fields are optional.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="customerIdentifier"
                  className="flex items-center gap-2 text-sm font-medium text-slate-700"
                >
                  <UserRound size={15} className="text-slate-400" />
                  Customer identifier
                </label>

                <input
                  id="customerIdentifier"
                  value={customerIdentifier}
                  onChange={(event) =>
                    setCustomerIdentifier(event.target.value)
                  }
                  className={inputClassName}
                  placeholder="Email or customer ID"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="feedbackDate"
                  className="flex items-center gap-2 text-sm font-medium text-slate-700"
                >
                  <CalendarDays size={15} className="text-slate-400" />
                  Feedback date
                </label>

                <input
                  id="feedbackDate"
                  type="date"
                  value={feedbackDate}
                  onChange={(event) =>
                    setFeedbackDate(event.target.value)
                  }
                  className={inputClassName}
                />
              </div>
            </div>
          </div>

          {/* API error */}
          {createFeedback.isError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0 text-red-600"
              />
              <p className="text-sm text-red-700">
                {(createFeedback.error as Error).message ||
                  "Unable to create feedback. Please try again."}
              </p>
            </div>
          )}
        </div>

        {/* Form actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Link
            to="/feedback"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              createFeedback.isPending || !feedbackText.trim()
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {createFeedback.isPending ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <MessageSquareText size={16} />
                Save Feedback
              </>
            )}
          </button>
        </div>
      </form>
    </main>
  );
}
