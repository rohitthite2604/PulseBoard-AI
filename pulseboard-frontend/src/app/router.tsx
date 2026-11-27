
import {
  createBrowserRouter,
  Navigate,
} from "react-router-dom";

import PlaceholderPage from "@/components/shared/PlaceholderPage";
import FeedbackListPage from "@/features/feedback/pages/FeedbackListPage";
import CreateFeedbackPage from "@/features/feedback/pages/CreateFeedbackPage";
import FeedbackDetailPage from "@/features/feedback/pages/FeedbackDetailPage";
import FeedbackImportPage from "@/features/feedback/pages/FeedbackImportPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: "/dashboard",
    element: (
      <PlaceholderPage
        title="Dashboard"
        description="Customer feedback analytics and insights."
      />
    ),
  },
  {
    path: "/feedback",
    element: <FeedbackListPage />,
  },
  {
    path: "/feedback/new",
    element: <CreateFeedbackPage />,
  },
  {
    path: "/feedback/:id",
    element: <FeedbackDetailPage />,
  },
  {
    path: "/processing",
    element: (
      <PlaceholderPage
        title="AI Processing"
        description="Manage pending feedback analysis."
      />
    ),
  },
  {
    path: "/recurring-issues",
    element: (
      <PlaceholderPage
        title="Recurring Issues"
        description="Explore recurring customer feedback patterns."
      />
    ),
  },
  {
    path: "/import",
    element: <FeedbackImportPage />,
  },
]);
