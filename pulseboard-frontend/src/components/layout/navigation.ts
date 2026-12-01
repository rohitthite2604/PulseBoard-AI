
import {
  Activity,
  LayoutDashboard,
  MessageSquare,
  BrainCircuit,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface NavigationGroup {
  title: string;
  items: NavigationItem[];
}

export const navigationGroups: NavigationGroup[] = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },
  {
    title: "FEEDBACK MANAGEMENT",
    items: [
      {
        label: "Feedback",
        path: "/feedback",
        icon: MessageSquare,
      },
      {
        label: "AI Processing",
        path: "/processing",
        icon: BrainCircuit,
      },
      {
        label: "Import CSV",
        path: "/import",
        icon: Upload,
        end: true,
      },
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      {
        label: "Recurring Issues",
        path: "/recurring-issues",
        icon: Activity,
        end: true,
      },
    ],
  },
];
