
import { Link } from "react-router-dom";
import { useRetryFailedAnalysis } from "../hooks/use-processing";
import type { ProcessingFeedback } from "../types/processing.types";

interface FailedFeedbackTableProps {
  feedback: ProcessingFeedback[];
  isLoading: boolean;
}

export default function FailedFeedbackTable({
  feedback,
  isLoading,
}: FailedFeedbackTableProps) {
  const retryMutation = useRetryFailedAnalysis();

  if (isLoading) {
    return (
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">
          Failed Feedback
        </h2>
        <p className="mt-4 text-sm text-gray-500">
          Loading failed feedback...
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 p-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Failed Feedback
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Review records whose AI analysis failed and retry them individually.
        </p>
      </div>

      {retryMutation.isError && (
        <div className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {retryMutation.error instanceof Error
            ? retryMutation.error.message
            : "Unable to retry analysis. Please try again."}
        </div>
      )}

      {feedback.length === 0 ? (
        <div className="p-8 text-center">
          <p className="font-medium text-gray-900">
            No failed feedback
          </p>
          <p className="mt-1 text-sm text-gray-500">
            All feedback analysis attempts are currently successful or pending.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Feedback</th>
                <th className="px-5 py-3 font-medium">Source</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {feedback.map((item) => {
                const isRetrying =
                  retryMutation.isPending &&
                  retryMutation.variables === item.id;

                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="max-w-md px-5 py-4">
                      <Link
                        to={`/feedback/${item.id}`}
                        className="line-clamp-2 font-medium text-gray-900 hover:text-indigo-600"
                      >
                        {item.feedbackText}
                      </Link>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {item.source.replaceAll("_", " ")}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {item.feedbackDate
                        ? new Date(item.feedbackDate).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => retryMutation.mutate(item.id)}
                        disabled={retryMutation.isPending}
                        className="rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isRetrying ? "Retrying..." : "Retry Analysis"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
