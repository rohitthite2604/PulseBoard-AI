
interface PlaceholderPageProps {
  title: string;
  description: string;
}

export default function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-semibold text-gray-900">
        {title}
      </h1>

      <p className="mt-2 text-gray-600">
        {description}
      </p>
    </main>
  );
}
