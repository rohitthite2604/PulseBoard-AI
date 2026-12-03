
import { useState } from "react";

import { useDashboardOverview } from "@/features/dashboard/hooks/use-dashboard";

import { useFailedFeedback } from "../hooks/use-processing";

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
      <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
        <div className="space-y-2">
          <div className="h-4 w-64 animate-pulse rounded bg-slate-200" />
          <div className="h-3 w-96 max-w-full animate-pulse rounded bg-slate-100" />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>

        <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
        <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </main>
    );
  }

  if (overviewQuery.isError || !overview) {
    return (
      <main className="mx-auto max-w-7xl p-4 sm:p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-red-800">
            Unable to load processing overview
          </h2>
          <p className="mt-1 text-sm text-red-700">
            Please refresh the page and try again.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      {/* Page Description */}
      <div>
        <p className="max-w-2xl text-sm leading-6 text-slate-500">
          Monitor AI analysis progress, process pending feedback, and review
          feedback records that need another analysis attempt.
        </p>
      </div>

      {/* Processing Metrics */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Processing Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Current status of feedback analysis across your workspace.
          </p>
        </div>

        <ProcessingOverview
          pendingCount={overview.pendingFeedback}
          failedCount={overview.failedFeedback}
          analyzedCount={overview.analyzedFeedback}
        />
      </section>

      {/* Batch Analysis */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Batch Analysis
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Run AI analysis on feedback records that are waiting to be
            processed.
          </p>
        </div>

        <BatchAnalysisPanel pendingCount={overview.pendingFeedback} />
      </section>

      {/* Failed Feedback */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Failed Analysis
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review feedback records whose AI analysis did not complete
            successfully.
          </p>
        </div>

        {failedQuery.isError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <h3 className="font-semibold text-red-800">
              Unable to load failed feedback
            </h3>
            <p className="mt-1 text-sm text-red-700">
              Please try refreshing the page.
            </p>
          </div>
        ) : (
          <>
            <FailedFeedbackTable
              feedback={failedFeedback}
              isLoading={failedQuery.isLoading}
            />

            {totalPages > 1 && (
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">
                  Page{" "}
                  <span className="font-semibold text-slate-800">
                    {failedPage + 1}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-800">
                    {totalPages}
                  </span>
                  {failedQuery.isFetching && (
                    <span className="ml-2 text-indigo-600">
                      Updating...
                    </span>
                  )}
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFailedPage((page) => page - 1)}
                    disabled={failedPage === 0 || failedQuery.isFetching}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => setFailedPage((page) => page + 1)}
                    disabled={
                      failedPage >= totalPages - 1 ||
                      failedQuery.isFetching
                    }
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
