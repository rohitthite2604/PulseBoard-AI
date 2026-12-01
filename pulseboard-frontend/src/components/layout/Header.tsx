
import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

import { navigationGroups } from "./navigation";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();

  const currentPage = navigationGroups
    .flatMap((group) => group.items)
    .find((item) => {
      if (item.end) {
        return location.pathname === item.path;
      }

      return (
        location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`)
      );
    });

  const pageTitle = currentPage?.label ?? "PulseBoard AI";

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {pageTitle}
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">
            Customer Feedback Intelligence
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden text-xs font-medium text-slate-500 sm:inline">
          Workspace
        </span>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
          PB
        </div>
      </div>
    </header>
  );
}
