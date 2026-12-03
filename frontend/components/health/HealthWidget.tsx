"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Loader2, Server } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface HealthResponse {
  status: string;
  service: string;
  database: string;
}

async function fetchHealth(): Promise<HealthResponse> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
  const response = await fetch(`${apiUrl}/api/health`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(
      body?.detail ?? `Backend returned HTTP ${response.status}`
    );
  }
  return response.json();
}

export function HealthWidget() {
  const { data, isLoading, isError, error } = useQuery<HealthResponse, Error>({
    queryKey: ["health"],
    queryFn: fetchHealth,
    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3 py-2 shadow-sm"
    >
      <Server className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />

      {isLoading && (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary-500" />
          <span className="text-xs font-medium text-muted-foreground">Checking backend…</span>
          <Skeleton className="h-2 w-8" />
        </>
      )}

      {!isLoading && !isError && data && (
        <>
          <Badge variant="success" className="border-0 px-2 py-0.5">
            <CheckCircle2 className="h-3 w-3" />
            Backend: ok
          </Badge>
          {data.database === "ok" && (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              · Database: ok
            </span>
          )}
          {data.database !== "ok" && (
            <Badge variant="outline" className="border-warning-500/30 text-warning-700 dark:text-warning-500">
              Database unavailable
            </Badge>
          )}
        </>
      )}

      {!isLoading && isError && (
        <>
          <Badge variant="outline" className="border-error-500/30 text-error-700 dark:text-error-500">
            <XCircle className="h-3 w-3" />
            {error?.message ?? "Backend unreachable"}
          </Badge>
        </>
      )}
    </div>
  );
}
