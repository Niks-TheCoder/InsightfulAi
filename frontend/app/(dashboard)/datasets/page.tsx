"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  Download,
  Eye,
  FileSpreadsheet,
  Loader2,
  Save,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { apiDelete, apiGet, apiPatch, downloadFile } from "@/lib/api";
import { formatBytes, formatDate } from "@/lib/format";
import type { Dataset, DatasetPreview } from "@/types/api";

export default function DatasetsPage() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState("");
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState("");

  const datasetsQuery = useQuery({
    queryKey: ["datasets"],
    queryFn: () => apiGet<Dataset[]>("/datasets?limit=100"),
  });
  const selectedDataset = datasetsQuery.data?.find((dataset) => dataset.id === selectedId);
  const previewQuery = useQuery({
    queryKey: ["dataset-preview", selectedId],
    queryFn: () => apiGet<DatasetPreview>(`/datasets/${selectedId}/preview`),
    enabled: Boolean(selectedId),
  });

  useEffect(() => {
    setMapping(selectedDataset?.column_mapping ?? {});
    setActionError("");
  }, [selectedDataset?.id]);

  const mappingMutation = useMutation({
    mutationFn: (input: { datasetId: string; column_mapping: Record<string, string> }) =>
      apiPatch<Dataset>(`/datasets/${input.datasetId}/mapping`, {
        column_mapping: input.column_mapping,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["datasets"] });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (datasetId: string) => apiDelete(`/datasets/${datasetId}`),
    onSuccess: async (_, datasetId) => {
      if (selectedId === datasetId) setSelectedId("");
      await queryClient.invalidateQueries({ queryKey: ["datasets"] });
    },
  });

  function handleSaveMapping() {
    if (!selectedDataset) return;
    setActionError("");
    const columnMapping = Object.fromEntries(
      Object.entries(mapping).filter(([, value]) => value.trim().length > 0)
    );
    mappingMutation.mutate({
      datasetId: selectedDataset.id,
      column_mapping: columnMapping,
    });
  }

  async function handleDownload(dataset: Dataset) {
    setActionError("");
    try {
      await downloadFile(`/datasets/${dataset.id}/download`, dataset.original_filename);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not download the dataset");
    }
  }

  function handleDelete(dataset: Dataset) {
    if (!window.confirm(`Delete "${dataset.original_filename}" and its saved analyses?`)) {
      return;
    }
    setActionError("");
    deleteMutation.mutate(dataset.id);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Data"
        title="My datasets"
        description="Review uploads, inspect sample rows, and map source columns before analysis."
        action={
          <Button asChild>
            <Link href="/upload">
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              Upload dataset
            </Link>
          </Button>
        }
      />

      {actionError && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          {actionError}
        </p>
      )}
      {mappingMutation.error && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not save column mapping: {mappingMutation.error.message}
        </p>
      )}
      {deleteMutation.error && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          Could not delete dataset: {deleteMutation.error.message}
        </p>
      )}

      {datasetsQuery.isLoading ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading datasets...
        </p>
      ) : datasetsQuery.error ? (
        <p role="alert" className="text-sm text-error-700">
          Could not load datasets: {datasetsQuery.error.message}
        </p>
      ) : datasetsQuery.data?.length ? (
        <div className="grid gap-5 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.4fr)]">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Your files ({datasetsQuery.data.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {datasetsQuery.data.map((dataset) => (
                <div
                  key={dataset.id}
                  className={`rounded-xl border p-3 transition-colors ${
                    selectedId === dataset.id
                      ? "border-primary-400 bg-primary-50/50 dark:border-primary-700 dark:bg-primary-900/15"
                      : "border-border"
                  }`}
                >
                  <button
                    type="button"
                    className="flex w-full items-start gap-3 text-left"
                    onClick={() => setSelectedId(dataset.id)}
                    aria-pressed={selectedId === dataset.id}
                  >
                    <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-foreground">
                        {dataset.original_filename}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {dataset.row_count.toLocaleString()} rows · {dataset.column_count} columns ·{" "}
                        {formatBytes(dataset.file_size)}
                      </span>
                      <span className="mt-1 block text-[11px] text-muted-foreground">
                        Uploaded {formatDate(dataset.created_at)}
                      </span>
                    </span>
                  </button>
                  <div className="mt-3 flex justify-end gap-1 border-t border-border/70 pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedId(dataset.id)}
                      aria-label={`Preview ${dataset.original_filename}`}
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      Preview
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleDownload(dataset)}
                      aria-label={`Download ${dataset.original_filename}`}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-error-700 hover:bg-error-50"
                      onClick={() => handleDelete(dataset)}
                      aria-label={`Delete ${dataset.original_filename}`}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-5">
            {selectedDataset ? (
              <>
                <Card>
                  <CardHeader className="flex-row items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle className="truncate">{selectedDataset.original_filename}</CardTitle>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {selectedDataset.row_count.toLocaleString()} rows ·{" "}
                        {selectedDataset.column_count} columns
                      </p>
                    </div>
                    <Button asChild size="sm">
                      <Link href="/analysis/new">
                        <BarChart3 className="h-4 w-4" aria-hidden="true" />
                        Analyze
                      </Link>
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <h3 className="mb-2 text-sm font-semibold text-foreground">Column mapping</h3>
                    <p className="mb-3 text-xs leading-5 text-muted-foreground">
                      Optionally rename columns for analysis. Leave a field blank to keep its source name.
                    </p>
                    <div className="space-y-2">
                      {selectedDataset.profile.columns.map((column) => (
                        <div
                          key={column.name}
                          className="grid gap-2 rounded-lg bg-muted/40 p-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">{column.name}</p>
                            <p className="text-xs capitalize text-muted-foreground">
                              {column.type} · {column.unique.toLocaleString()} unique ·{" "}
                              {column.missing_percent}% missing
                            </p>
                          </div>
                          <Input
                            aria-label={`Map ${column.name} to`}
                            placeholder={`Keep "${column.name}"`}
                            value={mapping[column.name] ?? ""}
                            onChange={(event) =>
                              setMapping((current) => ({
                                ...current,
                                [column.name]: event.target.value,
                              }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                    <Button
                      className="mt-3"
                      size="sm"
                      variant="outline"
                      onClick={handleSaveMapping}
                      disabled={mappingMutation.isPending}
                    >
                      {mappingMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Save className="h-4 w-4" aria-hidden="true" />
                      )}
                      Save mapping
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Data preview</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Showing up to 25 rows from the uploaded file.
                    </p>
                  </CardHeader>
                  <CardContent className="overflow-x-auto">
                    {previewQuery.isLoading ? (
                      <p className="py-4 text-sm text-muted-foreground">Loading preview...</p>
                    ) : previewQuery.error ? (
                      <p role="alert" className="text-sm text-error-700">
                        Could not load preview: {previewQuery.error.message}
                      </p>
                    ) : previewQuery.data ? (
                      <table className="w-full min-w-[560px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-border text-xs text-muted-foreground">
                            {previewQuery.data.columns.map((column) => (
                              <th key={column} className="px-3 py-2 first:pl-0 font-medium">{column}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {previewQuery.data.rows.map((row, rowIndex) => (
                            <tr key={rowIndex} className="border-b border-border/70 last:border-0">
                              {previewQuery.data.columns.map((column) => (
                                <td key={column} className="max-w-[240px] truncate px-3 py-2.5 first:pl-0 text-muted-foreground">
                                  {row[column] === null ? "—" : String(row[column])}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : null}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <EmptyState
                  icon={Eye}
                  title="Choose a dataset"
                  description="Select one of your files to see its profile, edit column mappings, and preview sample rows."
                />
              </Card>
            )}
          </div>
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={FileSpreadsheet}
            title="No datasets yet"
            description="Upload a CSV or XLSX file and its profile will appear here."
            action={{ label: "Upload dataset", href: "/upload" }}
          />
        </Card>
      )}
    </div>
  );
}
