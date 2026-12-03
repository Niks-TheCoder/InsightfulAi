"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Loader2 } from "lucide-react";
import { AnalysisViewer } from "@/components/analysis/AnalysisViewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { apiGet, apiPost } from "@/lib/api";
import type { Analysis, AnalysisRequest, Dataset } from "@/types/api";

export default function NewAnalysisPage() {
  const queryClient = useQueryClient();
  const [datasetId, setDatasetId] = useState("");
  const [name, setName] = useState("Dataset analysis");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  const datasetsQuery = useQuery({
    queryKey: ["datasets"],
    queryFn: () => apiGet<Dataset[]>("/datasets?limit=100"),
  });
  const analysisMutation = useMutation({
    mutationFn: (payload: AnalysisRequest) => apiPost<Analysis>("/analyses", payload),
    onSuccess: async (created) => {
      setAnalysis(created);
      await queryClient.invalidateQueries({ queryKey: ["analyses"] });
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAnalysis(null);
    analysisMutation.mutate({ dataset_id: datasetId, name });
  }

  const selectedDataset = datasetsQuery.data?.find((dataset) => dataset.id === datasetId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Create an analysis"
        description="Select a dataset to generate descriptive statistics, distributions, correlations, and trends."
      />

      {datasetsQuery.isLoading ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading your datasets...
        </p>
      ) : datasetsQuery.error ? (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not load datasets: {datasetsQuery.error.message}
        </p>
      ) : datasetsQuery.data?.length ? (
        <Card>
          <CardHeader>
            <CardTitle>Analysis setup</CardTitle>
            <p className="text-sm text-muted-foreground">
              Your dataset remains private to your workspace. The analysis is saved to history.
            </p>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
              onSubmit={handleSubmit}
            >
              <div className="space-y-1.5">
                <label htmlFor="dataset" className="text-sm font-medium text-foreground">Dataset</label>
                <select
                  id="dataset"
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-100/70"
                  value={datasetId}
                  onChange={(event) => {
                    setDatasetId(event.target.value);
                    setAnalysis(null);
                  }}
                  required
                >
                  <option value="" disabled>Select a dataset</option>
                  {datasetsQuery.data.map((dataset) => (
                    <option key={dataset.id} value={dataset.id}>
                      {dataset.original_filename} ({dataset.row_count.toLocaleString()} rows)
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="analysis-name" className="text-sm font-medium text-foreground">Analysis name</label>
                <Input
                  id="analysis-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={255}
                  required
                />
              </div>
              <Button type="submit" disabled={!datasetId || analysisMutation.isPending}>
                {analysisMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <BarChart3 className="h-4 w-4" aria-hidden="true" />
                    Run analysis
                  </>
                )}
              </Button>
            </form>

            {selectedDataset && (
              <p className="mt-4 text-xs text-muted-foreground">
                {selectedDataset.column_count} columns · {selectedDataset.file_type.toUpperCase()} ·{" "}
                {selectedDataset.profile.columns.length} profiled fields
              </p>
            )}

            {analysisMutation.error && (
              <p role="alert" className="mt-4 text-sm text-error-700 dark:text-error-500">
                Analysis failed: {analysisMutation.error.message}
              </p>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <EmptyState
            icon={BarChart3}
            title="Upload a dataset first"
            description="An analysis needs a CSV or XLSX dataset in your workspace."
            action={{ label: "Upload dataset", href: "/upload" }}
          />
        </Card>
      )}

      {analysis && <AnalysisViewer analysis={analysis} />}
    </div>
  );
}
