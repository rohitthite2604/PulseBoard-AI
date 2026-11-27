export interface FeedbackImportError {
  rowNumber: number;
  message: string;
}

export interface FeedbackImportResponse {
  totalRows: number;
  successfulRows: number;
  failedRows: number;
  errors: FeedbackImportError[];
}