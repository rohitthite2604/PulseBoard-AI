
import DashboardOverview from "../components/DashboardOverview";
import SentimentChart from "../components/SentimentChart";
import CategoryChart from "../components/CategoryChart";
import UrgencyChart from "../components/UrgencyChart";
import RecentFeedback from "../components/RecentFeedback";
import RecurringIssuesPreview from "../components/RecurringIssuesPreview";

import {
  useDashboardOverview,
  useSentimentDistribution,
  useCategoryDistribution,
  useUrgencyDistribution,
  useRecentFeedback,
  useDashboardRecurringPatterns,
} from "../hooks/use-dashboard";

export default function DashboardPage() {
  const overview = useDashboardOverview();
  const sentiment = useSentimentDistribution();
  const category = useCategoryDistribution();
  const urgency = useUrgencyDistribution();
  const recentFeedback = useRecentFeedback();
  const recurringPatterns = useDashboardRecurringPatterns();

  return (
    <main className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Understand customer feedback, identify trends and explore recurring issues.
        </p>
      </div>

      {/* KPI Overview */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">Overview</h2>

        {overview.isLoading ? (
          <p className="text-sm text-muted-foreground">
            Loading overview...
          </p>
        ) : overview.isError ? (
          <p className="text-sm text-red-600">
            Failed to load dashboard overview.
          </p>
        ) : overview.data ? (
          <DashboardOverview data={overview.data} />
        ) : null}
      </section>

      {/* Analytics Charts */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">Feedback Analytics</h2>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {sentiment.isLoading ? (
            <div className="rounded-xl border p-5 text-sm text-muted-foreground">
              Loading sentiment distribution...
            </div>
          ) : sentiment.isError ? (
            <div className="rounded-xl border p-5 text-sm text-red-600">
              Failed to load sentiment distribution.
            </div>
          ) : sentiment.data ? (
            <SentimentChart data={sentiment.data} />
          ) : null}

          {category.isLoading ? (
            <div className="rounded-xl border p-5 text-sm text-muted-foreground">
              Loading category distribution...
            </div>
          ) : category.isError ? (
            <div className="rounded-xl border p-5 text-sm text-red-600">
              Failed to load category distribution.
            </div>
          ) : category.data ? (
            <CategoryChart data={category.data} />
          ) : null}

          {urgency.isLoading ? (
            <div className="rounded-xl border p-5 text-sm text-muted-foreground">
              Loading urgency distribution...
            </div>
          ) : urgency.isError ? (
            <div className="rounded-xl border p-5 text-sm text-red-600">
              Failed to load urgency distribution.
            </div>
          ) : urgency.data ? (
            <UrgencyChart data={urgency.data} />
          ) : null}
        </div>
      </section>

      {/* Recent Feedback and Recurring Issues */}
      <section>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {recentFeedback.isLoading ? (
            <div className="rounded-xl border p-5 text-sm text-muted-foreground">
              Loading recent feedback...
            </div>
          ) : recentFeedback.isError ? (
            <div className="rounded-xl border p-5 text-sm text-red-600">
              Failed to load recent feedback.
            </div>
          ) : recentFeedback.data ? (
            <RecentFeedback data={recentFeedback.data} />
          ) : null}

          {recurringPatterns.isLoading ? (
            <div className="rounded-xl border p-5 text-sm text-muted-foreground">
              Loading recurring issues...
            </div>
          ) : recurringPatterns.isError ? (
            <div className="rounded-xl border p-5 text-sm text-red-600">
              Failed to load recurring issues.
            </div>
          ) : recurringPatterns.data ? (
            <RecurringIssuesPreview data={recurringPatterns.data} />
          ) : null}
        </div>
      </section>
    </main>
  );
}
