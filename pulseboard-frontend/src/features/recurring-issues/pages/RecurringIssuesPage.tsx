
import { useEffect, useState } from "react";

import PatternList from "../components/PatternList";
import { usePatterns } from "../hooks/use-patterns";

const PAGE_SIZE = 10;

export default function RecurringIssuesPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(0);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [search]);

  useEffect(() => {
    setPage(0);
  }, [category]);

  const patternsQuery = usePatterns({
    page,
    size: PAGE_SIZE,
    search: debouncedSearch || undefined,
    category: category || undefined,
  });

  const patterns = patternsQuery.data?.content ?? [];
  const totalElements = patternsQuery.data?.totalElements ?? 0;
  const totalPages = patternsQuery.data?.totalPages ?? 0;
  const availableCategories = [
    ...new Set(patterns.map((pattern) => pattern.category)),
  ].sort((a, b) => a.localeCompare(b));

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Recurring Issues
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Discover recurring customer problems identified from analyzed
          feedback.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="pattern-search"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Search patterns
            </label>
            <input
              id="pattern-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by category or summary..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
                htmlFor="pattern-category"
                className="mb-1 block text-sm font-medium text-gray-700"
            >
                Category
            </label>

            <select
                id="pattern-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
                <option value="">All categories</option>

                {availableCategories.map((item) => (
                <option key={item} value={item}>
                    {item}
                </option>
                ))}
            </select>
            </div>
        </div>

        <p className="mt-3 text-xs text-gray-500">
          {totalElements} recurring pattern(s) found
        </p>
      </div>

      {patternsQuery.isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Unable to load recurring issues. Please try refreshing the page.
        </div>
      )}

      {patternsQuery.isLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading recurring issues...
        </div>
      ) : !patternsQuery.isError ? (
        <PatternList patterns={patterns} />
      ) : null}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Page {page + 1} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => current - 1)}
              disabled={page === 0 || patternsQuery.isFetching}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>

            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={
                page >= totalPages - 1 || patternsQuery.isFetching
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
