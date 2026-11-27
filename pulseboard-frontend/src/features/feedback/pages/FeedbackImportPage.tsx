
import { useRef, useState, type ChangeEvent, } from "react";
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

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Import Feedback
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload a CSV file to import customer feedback into PulseBoard AI.
        </p>
      </div>

      <section className="rounded-xl border bg-card p-6 space-y-5">
        <div>
          <h2 className="font-semibold">Upload CSV file</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Select a CSV file containing your customer feedback.
          </p>
        </div>

        <div className="rounded-lg border-2 border-dashed p-8 text-center">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            disabled={importMutation.isPending}
            className="block w-full text-sm file:mr-4 file:rounded-md
              file:border-0 file:bg-primary file:px-4 file:py-2
              file:font-medium file:text-primary-foreground
              hover:file:opacity-90"
          />

          <p className="mt-3 text-xs text-muted-foreground">
            CSV only · Maximum file size: 5 MB · Maximum records: 1,000
          </p>
        </div>

        {selectedFile && (
          <div className="rounded-lg bg-muted p-3 text-sm">
            <p className="font-medium">{selectedFile.name}</p>
            <p className="text-muted-foreground">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
          </div>
        )}

        {validationError && (
          <p role="alert" className="text-sm text-destructive">
            {validationError}
          </p>
        )}

        {apiError && (
          <p role="alert" className="text-sm text-destructive">
            {apiError}
          </p>
        )}

        <button
          type="button"
          onClick={handleImport}
          disabled={!selectedFile || importMutation.isPending}
          className="rounded-md bg-primary px-5 py-2.5 text-sm
            font-medium text-primary-foreground disabled:cursor-not-allowed
            disabled:opacity-50"
        >
          {importMutation.isPending ? "Importing..." : "Import Feedback"}
        </button>
      </section>

      {result && (
        <section className="space-y-4 rounded-xl border bg-card p-6">
          <div>
            <h2 className="font-semibold">Import Results</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your CSV import has finished.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <ResultCard label="Total Records" value={result.totalRows} />
            <ResultCard
              label="Successfully Imported"
              value={result.successfulRows}
            />
            <ResultCard label="Failed Records" value={result.failedRows} />
          </div>

          {result.errors.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-medium">Rows with errors</h3>

              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left">Row</th>
                      <th className="px-4 py-3 text-left">Error</th>
                    </tr>
                  </thead>

                  <tbody>
                    {result.errors.map((error, index) => (
                      <tr key={`${error.rowNumber}-${index}`} className="border-t">
                        <td className="px-4 py-3">{error.rowNumber}</td>
                        <td className="px-4 py-3">{error.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            Imported feedback is saved with PENDING analysis status.
            AI analysis is not started automatically.
          </p>
        </section>
      )}
    </div>
  );
}

interface ResultCardProps {
  label: string;
  value: number;
}

function ResultCard({ label, value }: ResultCardProps) {
  return (
    <div className="rounded-lg border p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}
