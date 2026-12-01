
import { useState } from "react";
import { useRunBatchAnalysis } from "../hooks/use-processing";

interface BatchAnalysisPanelProps {
  pendingCount: number;
}

export default function BatchAnalysisPanel({
  pendingCount,
}: BatchAnalysisPanelProps) {
  const [batchSize, setBatchSize] = useState(5);
  const batchMutation = useRunBatchAnalysis();

  const handleRunAnalysis = () => {
    batchMutation.mutate({ batchSize });
  };

  const result = batchMutation.data;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Run AI Analysis
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Process pending feedback in batches. Analysis runs sequentially.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="batch-size"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Batch size
            </label>
            <input
              id="batch-size"
              type="number"
              min={1}
              max={20}
              value={batchSize}
              onChange={(event) => {
                const value = Number(event.target.value);
                setBatchSize(value);
              }}
              className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={
              pendingCount === 0 ||
              batchMutation.isPending ||
              !Number.isInteger(batchSize) ||
              batchSize < 1 ||
              batchSize > 20
            }
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {batchMutation.isPending ? "Processing..." : "Run Analysis"}
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm text-gray-500">
        {pendingCount.toLocaleString()} feedback record(s) are currently
        pending. You can process between 1 and 20 records per batch.
      </p>

      {batchMutation.isError && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {batchMutation.error instanceof Error
            ? batchMutation.error.message
            : "Unable to start batch analysis. Please try again."}
        </div>
      )}

      {result && (
        <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-medium text-gray-900">
              Latest batch result
            </h3>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                result.status === "COMPLETED"
                  ? "bg-emerald-100 text-emerald-700"
                  : result.status === "PARTIALLY_COMPLETED"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-red-100 text-red-700"
              }`}
            >
              {result.status.replaceAll("_", " ")}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ResultCount label="Selected" value={result.totalSelected} />
            <ResultCount label="Processed" value={result.processedCount} />
            <ResultCount label="Successful" value={result.successfulCount} />
            <ResultCount label="Failed" value={result.failedCount} />
          </div>

          {result.skippedCount > 0 && (
            <p className="mt-3 text-sm text-gray-600">
              {result.skippedCount} record(s) were skipped.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function ResultCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-white p-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}
