
import {
  createBrowserRouter,
  Navigate,
} from "react-router-dom";

import AppLayout from "@/components/layout/AppLayout";
import PlaceholderPage from "@/components/shared/PlaceholderPage";

import DashboardPage from "@/features/dashboard/pages/DashboardPage";
import FeedbackListPage from "@/features/feedback/pages/FeedbackListPage";
import CreateFeedbackPage from "@/features/feedback/pages/CreateFeedbackPage";
import FeedbackDetailPage from "@/features/feedback/pages/FeedbackDetailPage";
import FeedbackImportPage from "@/features/feedback/pages/FeedbackImportPage";
import ProcessingPage from "@/features/processing/pages/ProcessingPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
  },
  {
    element: <AppLayout />,
    children: [
      {
        path: "/dashboard",
        element: <DashboardPage />,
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
      { path: "/processing", 
        element: <ProcessingPage /> },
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
    ],
  },
]);
