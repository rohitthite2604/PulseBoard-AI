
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
    <main className="mx-auto max-w-[1600px] space-y-8 p-6 lg:p-8">

      {/* KPI Overview */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Overview
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A snapshot of your customer feedback.
          </p>
        </div>

        {overview.isLoading ? (
          <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
            Loading overview...
          </div>
        ) : overview.isError ? (
          <div className="rounded-xl border border-red-200 bg-card p-6 text-sm text-red-600">
            Failed to load dashboard overview.
          </div>
        ) : overview.data ? (
          <DashboardOverview data={overview.data} />
        ) : null}
      </section>

      {/* Analytics Charts */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Feedback Analytics
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore sentiment, categories and urgency across analyzed feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {sentiment.isLoading ? (
            <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              Loading sentiment distribution...
            </div>
          ) : sentiment.isError ? (
            <div className="rounded-xl border border-red-200 bg-card p-6 text-sm text-red-600">
              Failed to load sentiment distribution.
            </div>
          ) : sentiment.data ? (
            <SentimentChart data={sentiment.data} />
          ) : null}

          {category.isLoading ? (
            <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              Loading category distribution...
            </div>
          ) : category.isError ? (
            <div className="rounded-xl border border-red-200 bg-card p-6 text-sm text-red-600">
              Failed to load category distribution.
            </div>
          ) : category.data ? (
            <CategoryChart data={category.data} />
          ) : null}

          {urgency.isLoading ? (
            <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              Loading urgency distribution...
            </div>
          ) : urgency.isError ? (
            <div className="rounded-xl border border-red-200 bg-card p-6 text-sm text-red-600">
              Failed to load urgency distribution.
            </div>
          ) : urgency.data ? (
            <UrgencyChart data={urgency.data} />
          ) : null}
        </div>
      </section>

      {/* Recent Feedback and Recurring Issues */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Feedback Insights
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review recent customer feedback and recurring issues.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {recentFeedback.isLoading ? (
            <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              Loading recent feedback...
            </div>
          ) : recentFeedback.isError ? (
            <div className="rounded-xl border border-red-200 bg-card p-6 text-sm text-red-600">
              Failed to load recent feedback.
            </div>
          ) : recentFeedback.data ? (
            <RecentFeedback data={recentFeedback.data} />
          ) : null}

          {recurringPatterns.isLoading ? (
            <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              Loading recurring issues...
            </div>
          ) : recurringPatterns.isError ? (
            <div className="rounded-xl border border-red-200 bg-card p-6 text-sm text-red-600">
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
