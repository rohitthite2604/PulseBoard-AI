
import PatternCard from "./PatternCard";
import type { PatternResponse } from "../types/patterns.types";

interface PatternListProps {
  patterns: PatternResponse[];
}

export default function PatternList({ patterns }: PatternListProps) {
  if (patterns.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
        <h3 className="font-medium text-gray-900">
          No recurring issues found
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          Recurring issues appear when at least three successfully analyzed
          feedback records share a category.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {patterns.map((pattern) => (
        <PatternCard key={pattern.id} pattern={pattern} />
      ))}
    </div>
  );
}
