
import {
  createBrowserRouter,
  Navigate,
} from "react-router-dom";

import AppLayout from "@/components/layout/AppLayout";
import PatternDetailPage from "@/features/recurring-issues/pages/PatternDetailPage";

import DashboardPage from "@/features/dashboard/pages/DashboardPage";
import FeedbackListPage from "@/features/feedback/pages/FeedbackListPage";
import CreateFeedbackPage from "@/features/feedback/pages/CreateFeedbackPage";
import FeedbackDetailPage from "@/features/feedback/pages/FeedbackDetailPage";
import FeedbackImportPage from "@/features/feedback/pages/FeedbackImportPage";
import ProcessingPage from "@/features/processing/pages/ProcessingPage";
import RecurringIssuesPage from "@/features/recurring-issues/pages/RecurringIssuesPage";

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
      { path: "/recurring-issues", 
        element: <RecurringIssuesPage /> 
      },
      {
        path: "/import",
        element: <FeedbackImportPage />,
      },
      {
        path: "/recurring-issues/:patternId",
        element: <PatternDetailPage />,
      },
    ],
  },
]);
