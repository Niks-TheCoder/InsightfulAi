"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  Database,
  FileClock,
  FileText,
  Layers3,
  Plus,
  Sparkles,
  Upload,
} from "lucide-react";
import { HealthWidget } from "@/components/health/HealthWidget";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { apiGet } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Analysis, Dataset, Report } from "@/types/api";

export default function OverviewPage() {
  const datasetsQuery = useQuery({
    queryKey: ["datasets"],
    queryFn: () => apiGet<Dataset[]>("/datasets?limit=100"),
  });
  const analysesQuery = useQuery({
    queryKey: ["analyses"],
    queryFn: () => apiGet<Analysis[]>("/analyses?limit=100"),
  });
  const reportsQuery = useQuery({
    queryKey: ["reports"],
    queryFn: () => apiGet<Report[]>("/reports?limit=100"),
  });

  const datasets = datasetsQuery.data ?? [];
  const analyses = analysesQuery.data ?? [];
  const reports = reportsQuery.data ?? [];
  const rowsAnalyzed = analyses.reduce(
    (total, analysis) => total + analysis.result.overview.row_count,
    0
  );
  const error =
    datasetsQuery.error ?? analysesQuery.error ?? reportsQuery.error;

  const stats = [
    {
      label: "Datasets",
      value: datasetsQuery.isLoading ? "..." : String(datasets.length),
      note: "Uploaded to your workspace",
      icon: Database,
      tone: "bg-primary-50 text-primary-600 dark:bg-primary-900/35 dark:text-primary-300",
    },
    {
      label: "Analyses",
      value: analysesQuery.isLoading ? "..." : String(analyses.length),
      note: "Saved analysis runs",
      icon: BarChart3,
      tone: "bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
    },
    {
      label: "Reports",
      value: reportsQuery.isLoading ? "..." : String(reports.length),
      note: "HTML and PDF exports",
      icon: FileText,
      tone: "bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
    },
    {
      label: "Rows analyzed",
      value: analysesQuery.isLoading ? "..." : rowsAnalyzed.toLocaleString(),
      note: "Across saved analyses",
      icon: Layers3,
      tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Workspace overview"
        title="Your business, in focus."
        description="A clear starting point for turning business data into confident decisions."
        action={<HealthWidget />}
      />

      {error && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not load workspace data: {error.message}
        </p>
      )}

      <section
        aria-label="Workspace statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="group hover:shadow-md">
              <CardContent className="flex items-start justify-between gap-4 pt-5 sm:pt-6">
                <div>
                  <p className="text-[13px] font-medium text-muted-foreground">{stat.label}</p>
                  <p className="mt-3 text-[30px] font-semibold leading-none tracking-[-0.04em] text-foreground">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">{stat.note}</p>
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}>
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section aria-labelledby="quick-actions-title">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 id="quick-actions-title" className="text-base font-semibold tracking-tight text-foreground">
              Get started
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Choose a place to begin.</p>
          </div>
          <Badge variant="secondary" className="hidden sm:inline-flex">
            <Sparkles className="h-3 w-3 text-primary-600 dark:text-primary-300" />
            Your next step
          </Badge>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Link
            href="/upload"
            className="group rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <Card className="h-full overflow-hidden transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary-200 group-hover:shadow-md dark:group-hover:border-primary-700">
              <CardContent className="flex items-center gap-4 p-5 sm:p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                  <Upload className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground">Upload a dataset</span>
                  <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                    Bring in an Excel or CSV file to get started.
                  </span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-600 dark:group-hover:text-primary-300" />
              </CardContent>
            </Card>
          </Link>

          <Link
            href="/analysis/new"
            className="group rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <Card className="h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary-200 group-hover:shadow-md dark:group-hover:border-primary-700">
              <CardContent className="flex items-center gap-4 p-5 sm:p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-primary-100 bg-primary-50 text-primary-700 transition-transform duration-200 group-hover:scale-105 dark:border-primary-800 dark:bg-primary-900/35 dark:text-primary-200">
                  <Plus className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground">Create an analysis</span>
                  <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                    Explore profiles, distributions, and trends in a dataset.
                  </span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-600 dark:group-hover:text-primary-300" />
              </CardContent>
            </Card>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle>Recent datasets</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Your latest uploaded files.</p>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href="/datasets">
                View all <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-2">
            {datasetsQuery.isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Loading datasets...</p>
            ) : datasets.length === 0 ? (
              <EmptyState
                icon={Database}
                title="Your data starts here"
                description="Upload your first dataset and it will appear here, ready to explore."
                action={{ label: "Upload dataset", href: "/upload" }}
                compact
              />
            ) : (
              <ul className="divide-y divide-border">
                {datasets.slice(0, 4).map((dataset) => (
                  <li key={dataset.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{dataset.original_filename}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {dataset.row_count.toLocaleString()} rows · {dataset.column_count} columns
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatDate(dataset.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle>Recent analyses</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">A history of your business questions.</p>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href="/history">
                View all <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-2">
            {analysesQuery.isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Loading analyses...</p>
            ) : analyses.length === 0 ? (
              <EmptyState
                icon={FileClock}
                title="No analyses yet"
                description="Run an analysis to save findings and visualizations here."
                action={{ label: "Create analysis", href: "/analysis/new" }}
                compact
              />
            ) : (
              <ul className="divide-y divide-border">
                {analyses.slice(0, 4).map((analysis) => (
                  <li key={analysis.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{analysis.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {analysis.result.overview.row_count.toLocaleString()} rows analyzed
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatDate(analysis.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
