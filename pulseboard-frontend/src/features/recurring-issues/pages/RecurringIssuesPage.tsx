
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

  const hasActiveFilters = Boolean(search.trim() || category);

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      {/* Page Description */}
      <div>
        <p className="max-w-2xl text-sm leading-6 text-slate-500">
          Discover recurring customer problems identified from analyzed
          feedback. Explore patterns to understand common product issues
          and customer pain points.
        </p>
      </div>

      {/* Search and Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="pattern-search"
              className="block text-sm font-medium text-slate-700"
            >
              Search patterns
            </label>

            <input
              id="pattern-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by category or summary..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="pattern-category"
              className="block text-sm font-medium text-slate-700"
            >
              Filter by category
            </label>

            <select
              id="pattern-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(0);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-500">
            <span>
              {totalElements}
            </span>{" "}
            recurring {totalElements === 1 ? "pattern" : "patterns"} found
          </p>

          {patternsQuery.isFetching && !patternsQuery.isLoading && (
            <span className="text-xs font-medium text-indigo-600">
              Updating results...
            </span>
          )}
        </div>
      </section>

      {/* Error State */}
      {patternsQuery.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-red-800">
            Unable to load recurring issues
          </h2>
          <p className="mt-1 text-sm text-red-700">
            Please refresh the page and try again.
          </p>
        </div>
      )}

      {/* Pattern Results */}
      {!patternsQuery.isError && (
        <section className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Identified Patterns
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Explore recurring themes found across customer feedback.
            </p>
          </div>

          {patternsQuery.isLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : patterns.length > 0 ? (
            <PatternList patterns={patterns} />
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-500">
                <span aria-hidden="true">◎</span>
              </div>

              <h3 className="mt-4 font-semibold text-slate-900">
                {hasActiveFilters
                  ? "No matching patterns found"
                  : "No recurring patterns yet"}
              </h3>

              <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
                {hasActiveFilters
                  ? "Try changing your search term or selecting a different category."
                  : "Recurring patterns will appear here when enough analyzed feedback identifies common themes."}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Pagination */}
      {!patternsQuery.isError && totalPages > 1 && (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Page{" "}
            <span className="font-semibold text-slate-800">
              {page + 1}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800">
              {totalPages}
            </span>
            {patternsQuery.isFetching && (
              <span className="ml-2 text-indigo-600">
                Updating...
              </span>
            )}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => current - 1)}
              disabled={page === 0 || patternsQuery.isFetching}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={
                page >= totalPages - 1 || patternsQuery.isFetching
              }
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
