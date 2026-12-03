"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BarChart3, ChevronDown, ChevronUp, Clock3, Loader2, Trash2 } from "lucide-react";
import { AnalysisViewer } from "@/components/analysis/AnalysisViewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { apiDelete, apiGet } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Analysis } from "@/types/api";

export default function HistoryPage() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState("");
  const analysesQuery = useQuery({
    queryKey: ["analyses"],
    queryFn: () => apiGet<Analysis[]>("/analyses?limit=100"),
  });
  const deleteMutation = useMutation({
    mutationFn: (analysisId: string) => apiDelete(`/analyses/${analysisId}`),
    onSuccess: async (_, analysisId) => {
      if (selectedId === analysisId) setSelectedId("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["analyses"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
        queryClient.invalidateQueries({ queryKey: ["insights"] }),
      ]);
    },
  });

  const analyses = analysesQuery.data ?? [];
  const selectedAnalysis = analyses.find((analysis) => analysis.id === selectedId);

  function deleteAnalysis(analysis: Analysis) {
    if (!window.confirm(`Delete analysis "${analysis.name}" and its reports?`)) return;
    deleteMutation.mutate(analysis.id);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Analysis history"
        description="Review saved results, reopen visualizations, and remove old analysis runs."
        action={
          <Button asChild>
            <Link href="/analysis/new">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              New analysis
            </Link>
          </Button>
        }
      />

      {analysesQuery.error && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not load analysis history: {analysesQuery.error.message}
        </p>
      )}
      {deleteMutation.error && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not delete analysis: {deleteMutation.error.message}
        </p>
      )}

      {analysesQuery.isLoading ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading history...
        </p>
      ) : analyses.length ? (
        <div className="space-y-3">
          {analyses.map((analysis) => (
            <Card key={analysis.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                    <Clock3 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{analysis.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {analysis.result.overview.row_count.toLocaleString()} rows ·{" "}
                      {analysis.result.overview.column_count} columns ·{" "}
                      {formatDate(analysis.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href="/reports">Create report</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-expanded={selectedId === analysis.id}
                    onClick={() => setSelectedId((current) => current === analysis.id ? "" : analysis.id)}
                  >
                    {selectedId === analysis.id ? (
                      <>
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                        Hide
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        Results
                      </>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-error-700 hover:bg-error-50"
                    aria-label={`Delete ${analysis.name}`}
                    disabled={deleteMutation.isPending}
                    onClick={() => deleteAnalysis(analysis)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </CardContent>
              {selectedId === analysis.id && selectedAnalysis && (
                <CardContent className="border-t border-border pt-5">
                  <AnalysisViewer analysis={selectedAnalysis} />
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Nothing in your history yet</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <EmptyState
              icon={Clock3}
              title="Run your first analysis"
              description="Completed results will be saved here so you can return to them later."
              action={{ label: "Create an analysis", href: "/analysis/new" }}
              compact
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
