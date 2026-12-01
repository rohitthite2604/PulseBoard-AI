
interface ProcessingOverviewProps {
  pendingCount: number;
  failedCount: number;
  analyzedCount: number;
}

const cards = [
  {
    key: "pending",
    label: "Pending",
    description: "Waiting for analysis",
    valueClass: "text-amber-600",
    borderClass: "border-amber-200",
  },
  {
    key: "failed",
    label: "Failed",
    description: "Require retry",
    valueClass: "text-red-600",
    borderClass: "border-red-200",
  },
  {
    key: "analyzed",
    label: "Successfully analyzed",
    description: "Analysis completed",
    valueClass: "text-emerald-600",
    borderClass: "border-emerald-200",
  },
] as const;

export default function ProcessingOverview({
  pendingCount,
  failedCount,
  analyzedCount,
}: ProcessingOverviewProps) {
  const counts = {
    pending: pendingCount,
    failed: failedCount,
    analyzed: analyzedCount,
  };

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.key}
          className={`rounded-xl border ${card.borderClass} bg-white p-5 shadow-sm`}
        >
          <p className="text-sm font-medium text-gray-500">{card.label}</p>

          <p className={`mt-2 text-3xl font-semibold ${card.valueClass}`}>
            {counts[card.key].toLocaleString()}
          </p>

          <p className="mt-1 text-sm text-gray-500">{card.description}</p>
        </div>
      ))}
    </section>
  );
}
