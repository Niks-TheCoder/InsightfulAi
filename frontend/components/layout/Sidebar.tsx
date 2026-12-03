"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Database,
  FileClock,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Plus,
  Settings2,
  Upload,
  Workflow,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationGroups = [
  {
    label: "Workspace",
    items: [{ label: "Overview", href: "/overview", icon: LayoutDashboard }],
  },
  {
    label: "Data",
    items: [
      { label: "Upload data", href: "/upload", icon: Upload },
      { label: "My datasets", href: "/datasets", icon: Database },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Create analysis", href: "/analysis/new", icon: Plus },
      { label: "AI insights", href: "/insights", icon: Lightbulb },
      { label: "Reports", href: "/reports", icon: FileText },
      { label: "Analysis history", href: "/history", icon: FileClock },
    ],
  },
  {
    label: "Preferences",
    items: [{ label: "Settings", href: "/settings", icon: Settings2 }],
  },
];

interface SidebarProps {
  mobileOpen: boolean;
  onNavigate: () => void;
}

export function Sidebar({ mobileOpen, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Main navigation"
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-[272px] shrink-0 flex-col border-r border-border bg-card px-4 pb-4 pt-5 shadow-xl transition-transform duration-300 ease-soft-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <Link
        href="/overview"
        onClick={onNavigate}
        className="mb-9 flex items-center gap-3 rounded-xl px-2 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
          <Workflow className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold tracking-tight text-foreground">
            InsightFlow
          </span>
          <span className="mt-0.5 block text-[11px] font-medium tracking-wide text-muted-foreground">
            BUSINESS INTELLIGENCE
          </span>
        </span>
      </Link>

      <nav className="flex-1 space-y-6 overflow-y-auto" aria-label="Workspace">
        {navigationGroups.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href === "/overview" && pathname === "/");

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-primary-50 text-primary-700 dark:bg-primary-900/35 dark:text-primary-200"
                        : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800/70 dark:hover:text-white"
                    )}
                  >
                    {active && (
                      <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-primary-600 dark:bg-primary-400" />
                    )}
                    <Icon
                      className={cn(
                        "h-[17px] w-[17px] shrink-0 transition-colors",
                        active
                          ? "text-primary-600 dark:text-primary-300"
                          : "text-neutral-400 group-hover:text-neutral-600 dark:text-neutral-500 dark:group-hover:text-neutral-200"
                      )}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-6 rounded-xl border border-primary-100 bg-primary-50/70 p-3.5 dark:border-primary-800/70 dark:bg-primary-900/20">
        <div className="mb-2 flex items-center gap-2 text-primary-700 dark:text-primary-200">
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-semibold">Insight workspace</span>
        </div>
        <p className="text-xs leading-5 text-neutral-600 dark:text-neutral-300">
          Turn business data into clearer decisions.
        </p>
      </div>
    </aside>
  );
}
