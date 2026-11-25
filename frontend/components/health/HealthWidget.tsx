"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Loader2, Server } from "lucide-react";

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
    <div className="inline-flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
      <Server className="h-4 w-4 shrink-0 text-muted-foreground" />

      {isLoading && (
        <>
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Checking backend…</span>
        </>
      )}

      {!isLoading && !isError && data && (
        <>
          <CheckCircle2 className="h-4 w-4 text-success-500" />
          <span className="text-sm font-medium text-foreground">
            Backend: ok
          </span>
          {data.database === "ok" && (
            <span className="text-xs text-muted-foreground">· Database: ok</span>
          )}
          {data.database !== "ok" && (
            <span className="text-xs text-warning-500">· Database: unavailable</span>
          )}
        </>
      )}

      {!isLoading && isError && (
        <>
          <XCircle className="h-4 w-4 text-error-500" />
          <span className="text-sm text-error-500">
            {error?.message ?? "Backend unreachable"}
          </span>
        </>
      )}
    </div>
  );
}
