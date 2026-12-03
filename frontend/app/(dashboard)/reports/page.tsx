"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FileText, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { apiDelete, apiGet, apiPost, downloadFile } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Analysis, Report } from "@/types/api";

export default function ReportsPage() {
  const queryClient = useQueryClient();
  const [analysisId, setAnalysisId] = useState("");
  const [title, setTitle] = useState("");
  const [actionError, setActionError] = useState("");

  const analysesQuery = useQuery({
    queryKey: ["analyses"],
    queryFn: () => apiGet<Analysis[]>("/analyses?limit=100"),
  });
  const reportsQuery = useQuery({
    queryKey: ["reports"],
    queryFn: () => apiGet<Report[]>("/reports?limit=100"),
  });
  const createMutation = useMutation({
    mutationFn: (input: { analysis_id: string; title: string }) =>
      apiPost<Report>("/reports", input),
    onSuccess: async () => {
      setTitle("");
      await queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (reportId: string) => apiDelete(`/reports/${reportId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });

  async function handleDownload(report: Report, format: "html" | "pdf") {
    setActionError("");
    try {
      await downloadFile(
        `/reports/${report.id}/download?format=${format}`,
        `insightflow-report-${report.id}.${format}`
      );
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not download report");
    }
  }

  function handleDelete(report: Report) {
    if (!window.confirm(`Delete report "${report.title}"?`)) return;
    deleteMutation.mutate(report.id);
  }

  const analyses = analysesQuery.data ?? [];
  const reports = reportsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Reports"
        description="Create and download shareable HTML or PDF summaries of your saved analyses."
      />

      {actionError && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          {actionError}
        </p>
      )}
      {createMutation.error && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not create report: {createMutation.error.message}
        </p>
      )}
      {deleteMutation.error && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not delete report: {deleteMutation.error.message}
        </p>
      )}
      {(analysesQuery.error || reportsQuery.error) && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not load reports or analyses: {(analysesQuery.error ?? reportsQuery.error)?.message}
        </p>
      )}

      {analyses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Create a report</CardTitle>
            <p className="text-sm text-muted-foreground">
              Reports include the profile, analysis findings, chart data, and any generated AI insight.
            </p>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
              onSubmit={(event) => {
                event.preventDefault();
                createMutation.mutate({ analysis_id: analysisId, title: title.trim() || "Analysis report" });
              }}
            >
              <div className="space-y-1.5">
                <label htmlFor="report-analysis" className="text-sm font-medium text-foreground">
                  Analysis
                </label>
                <select
                  id="report-analysis"
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-100/70"
                  value={analysisId}
                  onChange={(event) => setAnalysisId(event.target.value)}
                  required
                >
                  <option value="" disabled>Select an analysis</option>
                  {analyses.map((analysis) => (
                    <option key={analysis.id} value={analysis.id}>{analysis.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="report-title" className="text-sm font-medium text-foreground">
                  Report title
                </label>
                <Input
                  id="report-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={255}
                  placeholder="Analysis report"
                />
              </div>
              <Button type="submit" disabled={!analysisId || createMutation.isPending}>
                {createMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                Create report
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {reportsQuery.isLoading ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading reports...
        </p>
      ) : reports.length ? (
        <div className="space-y-3">
          {reports.map((report) => (
            <Card key={report.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{report.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Created {formatDate(report.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => void handleDownload(report, "html")}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    HTML
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => void handleDownload(report, "pdf")}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    PDF
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-error-700 hover:bg-error-50"
                    aria-label={`Delete ${report.title}`}
                    disabled={deleteMutation.isPending}
                    onClick={() => handleDelete(report)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={FileText}
            title="No reports yet"
            description={
              analyses.length
                ? "Choose an analysis above to create a shareable HTML or PDF report."
                : "Run an analysis first. You can then turn its results into an HTML or PDF report."
            }
            action={analyses.length ? undefined : { label: "Create an analysis", href: "/analysis/new" }}
          />
        </Card>
      )}
    </div>
  );
}
