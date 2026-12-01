
import { useState } from "react";

import { useDashboardOverview } from "@/features/dashboard/hooks/use-dashboard";

import {
  useFailedFeedback,
} from "../hooks/use-processing";

import ProcessingOverview from "../components/ProcessingOverview";
import BatchAnalysisPanel from "../components/BatchAnalysisPanel";
import FailedFeedbackTable from "../components/FailedFeedbackTable";

const PAGE_SIZE = 10;

export default function ProcessingPage() {
  const [failedPage, setFailedPage] = useState(0);

  const overviewQuery = useDashboardOverview();
  const failedQuery = useFailedFeedback(failedPage, PAGE_SIZE);

  const overview = overviewQuery.data;
  const failedFeedback = failedQuery.data?.content ?? [];
  const totalPages = failedQuery.data?.totalPages ?? 0;

  if (overviewQuery.isLoading) {
    return (
      <div className="p-6">
        <p className="text-sm text-gray-500">
          Loading processing overview...
        </p>
      </div>
    );
  }

  if (overviewQuery.isError || !overview) {
    return (
      <div className="p-6">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Unable to load the processing overview. Please refresh the page.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          AI Processing
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Run AI analysis on pending feedback and recover failed analysis
          attempts.
        </p>
      </div>

      <ProcessingOverview
        pendingCount={overview.pendingFeedback}
        failedCount={overview.failedFeedback}
        analyzedCount={overview.analyzedFeedback}
      />

      <BatchAnalysisPanel pendingCount={overview.pendingFeedback} />

      {failedQuery.isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Unable to load failed feedback. Please try refreshing the page.
        </div>
      ) : (
        <>
          <FailedFeedbackTable
            feedback={failedFeedback}
            isLoading={failedQuery.isLoading}
          />

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Page {failedPage + 1} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFailedPage((page) => page - 1)}
                  disabled={failedPage === 0 || failedQuery.isFetching}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => setFailedPage((page) => page + 1)}
                  disabled={
                    failedPage >= totalPages - 1 || failedQuery.isFetching
                  }
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
