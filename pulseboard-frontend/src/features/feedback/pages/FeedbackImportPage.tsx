
import { useRef, useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import {
  Upload,
  FileSpreadsheet,
  FileText,
  X,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Info,
} from "lucide-react";

import { useImportFeedback } from "../hooks/use-import-feedback";
import type { FeedbackImportResponse } from "../types/feedback-import.types";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const getErrorMessage = (error: unknown): string => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (error as {
      response?: {
        data?: {
          detail?: string;
          message?: string;
        };
      };
    }).response;

    return (
      response?.data?.detail ??
      response?.data?.message ??
      "Unable to import the CSV file."
    );
  }

  return error instanceof Error
    ? error.message
    : "Unable to import the CSV file.";
};

export default function FeedbackImportPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState("");
  const [result, setResult] =
    useState<FeedbackImportResponse | null>(null);
  const [apiError, setApiError] = useState("");

  const importMutation = useImportFeedback();

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    setValidationError("");
    setApiError("");
    setResult(null);
    setSelectedFile(null);

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setValidationError("Please select a CSV file.");
      event.target.value = "";
      return;
    }

    if (file.size === 0) {
      setValidationError("The selected file is empty.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setValidationError("File size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    setApiError("");
    setResult(null);

    try {
      const response = await importMutation.mutateAsync(selectedFile);
      setResult(response);
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setValidationError("");
    setApiError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const inputFile = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (size: number) => {
    return size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(2)} MB`
      : `${(size / 1024).toFixed(1)} KB`;
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6 lg:p-8">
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
            Import Feedback
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload a CSV file to import customer feedback into PulseBoard AI.
          </p>
        </div>
      </section>

      {/* Upload section */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-7">
        <div className="mb-6">
          <h2 className="font-semibold text-slate-900">
            Upload CSV file
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select a CSV file containing your customer feedback records.
          </p>
        </div>

        {/* File selection area */}
        <div
          onClick={inputFile}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              inputFile();
            }
          }}
          role="button"
          tabIndex={importMutation.isPending ? -1 : 0}
          aria-disabled={importMutation.isPending}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-5 py-10 text-center transition hover:border-indigo-300 hover:bg-indigo-50/30 ${
            importMutation.isPending
              ? "pointer-events-none opacity-60"
              : ""
          }`}
        >
          <div className="mb-4 rounded-xl bg-indigo-50 p-4">
            <Upload size={26} className="text-indigo-600" />
          </div>

          <h3 className="font-semibold text-slate-800">
            Choose a CSV file
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Click here to browse your files
          </p>

          <p className="mt-3 text-xs text-slate-400">
            CSV only · Maximum file size: 5 MB · Maximum records: 1,000
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            disabled={importMutation.isPending}
            className="hidden"
          />
        </div>

        {/* Selected file */}
        {selectedFile && (
          <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-indigo-100 bg-indigo-50/50 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="rounded-lg bg-white p-2">
                <FileSpreadsheet
                  size={22}
                  className="text-indigo-600"
                />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-slate-500">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={clearSelectedFile}
              disabled={importMutation.isPending}
              aria-label="Remove selected file"
              className="rounded-md p-2 text-slate-400 transition hover:bg-white hover:text-red-600"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Validation error */}
        {validationError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3"
          >
            <AlertCircle
              size={17}
              className="mt-0.5 shrink-0 text-red-600"
            />
            <p className="text-sm text-red-700">
              {validationError}
            </p>
          </div>
        )}

        {/* API error */}
        {apiError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3"
          >
            <AlertCircle
              size={17}
              className="mt-0.5 shrink-0 text-red-600"
            />
            <p className="text-sm text-red-700">{apiError}</p>
          </div>
        )}

        {/* Import action */}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-400">
            Make sure your CSV follows the required column format.
          </p>

          <button
            type="button"
            onClick={handleImport}
            disabled={!selectedFile || importMutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {importMutation.isPending ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Importing...
              </>
            ) : (
              <>
                <Upload size={16} />
                Import Feedback
              </>
            )}
          </button>
        </div>
      </section>

      {/* CSV format guidance */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-blue-50 p-2">
            <Info size={18} className="text-blue-600" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-slate-900">
              CSV format requirements
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your CSV file should contain the following columns.
            </p>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[450px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Column</th>
                <th className="px-4 py-3 font-semibold">Requirement</th>
                <th className="px-4 py-3 font-semibold">Description</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-3 font-medium text-slate-800">
                  feedback_text
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                    Required
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  Customer feedback content
                </td>
              </tr>

              <tr>
                <td className="px-4 py-3 font-medium text-slate-800">
                  source
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    Optional
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  SUPPORT, SURVEY, REVIEW, EMAIL, OTHER
                </td>
              </tr>

              <tr>
                <td className="px-4 py-3 font-medium text-slate-800">
                  customer_identifier
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    Optional
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  Customer email or identifier
                </td>
              </tr>

              <tr>
                <td className="px-4 py-3 font-medium text-slate-800">
                  feedback_date
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    Optional
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  Feedback date
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3">
          <AlertTriangle
            size={16}
            className="mt-0.5 shrink-0 text-amber-600"
          />
          <p className="text-xs leading-5 text-amber-800">
            Invalid rows are reported individually. Valid rows can still be
            imported successfully.
          </p>
        </div>
      </section>

      {/* Import results */}
      {result && (
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-7">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-green-50 p-2">
              <CheckCircle2 size={20} className="text-green-600" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Import Results
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your CSV import has finished.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <ResultCard
              label="Total Records"
              value={result.totalRows}
              icon={<FileText size={19} />}
              style="slate"
            />

            <ResultCard
              label="Successfully Imported"
              value={result.successfulRows}
              icon={<CheckCircle2 size={19} />}
              style="green"
            />

            <ResultCard
              label="Failed Records"
              value={result.failedRows}
              icon={<AlertCircle size={19} />}
              style="red"
            />
          </div>

          {result.errors.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-800">
                  Rows with errors
                </h3>

                <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                  {result.errors.length} errors
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full min-w-[450px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Row</th>
                      <th className="px-4 py-3 font-semibold">Error details</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {result.errors.map((error, index) => (
                      <tr key={`${error.rowNumber}-${index}`}>
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                          {error.rowNumber}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {error.message}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/60 p-4">
            <Info
              size={17}
              className="mt-0.5 shrink-0 text-blue-600"
            />
            <p className="text-sm leading-5 text-blue-800">
              Imported feedback is saved with PENDING analysis status.
              AI analysis is not started automatically.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
            <Link
              to="/feedback"
              className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              View Feedback
            </Link>

            <button
              type="button"
              onClick={() => {
                setResult(null);
                setValidationError("");
                setApiError("");
              }}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Import Another File
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

interface ResultCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  style: "slate" | "green" | "red";
}

function ResultCard({
  label,
  value,
  icon,
  style,
}: ResultCardProps) {
  const styles = {
    slate: {
      container: "border-slate-200 bg-slate-50/70",
      icon: "bg-white text-slate-600",
      value: "text-slate-900",
    },
    green: {
      container: "border-green-200 bg-green-50/50",
      icon: "bg-white text-green-600",
      value: "text-green-700",
    },
    red: {
      container: "border-red-200 bg-red-50/50",
      icon: "bg-white text-red-600",
      value: "text-red-700",
    },
  };

  const selectedStyle = styles[style];

  return (
    <div className={`rounded-xl border p-4 ${selectedStyle.container}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600">
          {label}
        </p>
        <div className={`rounded-lg p-2 ${selectedStyle.icon}`}>
          {icon}
        </div>
      </div>

      <p className={`mt-3 text-3xl font-semibold ${selectedStyle.value}`}>
        {value.toLocaleString()}
      </p>
    </div>
  );
}
