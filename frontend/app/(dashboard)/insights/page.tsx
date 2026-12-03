"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lightbulb, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { apiGet, apiPost } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Analysis, Insight } from "@/types/api";

export default function InsightsPage() {
  const queryClient = useQueryClient();
  const analysesQuery = useQuery({
    queryKey: ["analyses"],
    queryFn: () => apiGet<Analysis[]>("/analyses?limit=100"),
  });
  const insightMutation = useMutation({
    mutationFn: (analysisId: string) =>
      apiPost<Insight>(`/insights/${analysisId}`),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["analyses"] }),
        queryClient.invalidateQueries({ queryKey: ["insights"] }),
      ]);
    },
  });

  const analyses = analysesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="AI insights"
        description="Ask the AI to interpret aggregate analysis results and highlight caveats."
      />

      <div className="rounded-xl border border-primary-200 bg-primary-50/50 p-4 text-sm leading-6 text-primary-900 dark:border-primary-800 dark:bg-primary-900/20 dark:text-primary-100">
        AI is optional. When requested, only aggregate profiles and column names are sent to the configured OpenAI model; raw data rows and categorical sample values are not sent.
      </div>

      {analysesQuery.error && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not load analyses: {analysesQuery.error.message}
        </p>
      )}
      {insightMutation.error && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not generate an insight: {insightMutation.error.message}
          {insightMutation.error.message.includes("OPENAI_API_KEY") && (
            <span> Add the key to your backend .env file and restart the backend.</span>
          )}
        </p>
      )}

      {analysesQuery.isLoading ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading analyses...
        </p>
      ) : analyses.length ? (
        <div className="space-y-4">
          {analyses.map((analysis) => (
            <Card key={analysis.id}>
              <CardHeader className="flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>{analysis.name}</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {analysis.result.overview.row_count.toLocaleString()} rows ·{" "}
                    {analysis.result.overview.column_count} columns · {formatDate(analysis.created_at)}
                  </p>
                </div>
                <Button
                  variant={analysis.result.ai_insight ? "outline" : "default"}
                  size="sm"
                  onClick={() => insightMutation.mutate(analysis.id)}
                  disabled={insightMutation.isPending}
                >
                  {insightMutation.isPending && insightMutation.variables === analysis.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  )}
                  {analysis.result.ai_insight ? "Regenerate" : "Generate insight"}
                </Button>
              </CardHeader>
              <CardContent>
                {analysis.result.ai_insight ? (
                  <div className="whitespace-pre-wrap rounded-lg bg-muted/50 p-4 text-sm leading-6 text-foreground">
                    {analysis.result.ai_insight}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Generate a concise interpretation based on this analysis.
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={Lightbulb}
            title="Run an analysis first"
            description="AI insights are generated from saved analysis results."
            action={{ label: "Create an analysis", href: "/analysis/new" }}
          />
        </Card>
      )}

      <div className="text-sm text-muted-foreground">
        Want a formatted copy?{" "}
        <Link href="/reports" className="font-medium text-primary-700 hover:underline dark:text-primary-300">
          Create a report
        </Link>
        .
      </div>
    </div>
  );
}
