"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type DragEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, FileSpreadsheet, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { apiUpload } from "@/lib/api";
import { formatBytes } from "@/lib/format";
import type { Dataset } from "@/types/api";

const MAX_FILE_SIZE = 25 * 1_000_000;

export default function UploadPage() {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState("");
  const [uploadedDataset, setUploadedDataset] = useState<Dataset | null>(null);

  const uploadMutation = useMutation({
    mutationFn: (selectedFile: File) => apiUpload<Dataset>("/datasets", selectedFile),
    onSuccess: async (dataset) => {
      setUploadedDataset(dataset);
      setFile(null);
      await queryClient.invalidateQueries({ queryKey: ["datasets"] });
    },
  });

  function chooseFile(selectedFile?: File) {
    if (!selectedFile) return;
    setUploadedDataset(null);
    setValidationError("");
    const extension = selectedFile.name.split(".").pop()?.toLowerCase();
    if (extension !== "csv" && extension !== "xlsx") {
      setFile(null);
      setValidationError("Choose a CSV or XLSX file.");
      return;
    }
    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setValidationError("Files must be 25 MB or smaller.");
      return;
    }
    setFile(selectedFile);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    chooseFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    chooseFile(event.dataTransfer.files[0]);
  }

  async function handleUpload() {
    if (!file) return;
    setValidationError("");
    try {
      await uploadMutation.mutateAsync(file);
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : "The file could not be uploaded.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Data"
        title="Upload data"
        description="Upload a CSV or Excel workbook to profile its columns and start an analysis."
      />

      <Card>
        <CardHeader>
          <CardTitle>Select a dataset</CardTitle>
          <p className="text-sm text-muted-foreground">
            CSV and XLSX files are supported. Maximum size is 25 MB and datasets can contain up to 100,000 rows.
          </p>
        </CardHeader>
        <CardContent>
          <label
            htmlFor="dataset-file"
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
            className="flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 px-5 py-9 text-center transition-colors hover:border-primary-400 hover:bg-primary-50/40 dark:hover:border-primary-700 dark:hover:bg-primary-900/10"
          >
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold text-foreground">Drop a file here or browse</span>
            <span className="mt-1 text-xs text-muted-foreground">.csv or .xlsx, up to 25 MB</span>
            <Input
              id="dataset-file"
              type="file"
              accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="sr-only"
              onChange={handleInputChange}
            />
          </label>

          {file && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
              <div className="flex min-w-0 items-center gap-3">
                <FileSpreadsheet className="h-5 w-5 shrink-0 text-primary-600" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                </div>
              </div>
              <Button onClick={() => void handleUpload()} disabled={uploadMutation.isPending}>
                {uploadMutation.isPending ? "Uploading and profiling..." : "Upload dataset"}
              </Button>
            </div>
          )}

          {validationError && (
            <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-error-700 dark:text-error-500">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {validationError}
            </p>
          )}

          {uploadedDataset && (
            <div className="mt-6 rounded-xl border border-success-500/30 bg-success-50/40 p-4 dark:bg-success-500/5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success-700" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-foreground">Dataset uploaded and profiled</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {uploadedDataset.original_filename} · {uploadedDataset.row_count.toLocaleString()} rows ·{" "}
                      {uploadedDataset.column_count} columns
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href="/datasets">View datasets</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href="/analysis/new">Analyze dataset</Link>
                  </Button>
                </div>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Column</th>
                      <th className="py-2 pr-4 font-medium">Detected type</th>
                      <th className="py-2 pr-4 font-medium">Missing</th>
                      <th className="py-2 font-medium">Unique values</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uploadedDataset.profile.columns.map((column) => (
                      <tr key={column.name} className="border-b border-border/70 last:border-0">
                        <td className="py-2.5 pr-4 font-medium text-foreground">{column.name}</td>
                        <td className="py-2.5 pr-4 capitalize text-muted-foreground">{column.type}</td>
                        <td className="py-2.5 pr-4 text-muted-foreground">
                          {column.missing.toLocaleString()} ({column.missing_percent}%)
                        </td>
                        <td className="py-2.5 text-muted-foreground">{column.unique.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
