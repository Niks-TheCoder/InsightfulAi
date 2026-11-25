import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HealthWidget } from "./HealthWidget";

function renderWidget() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <HealthWidget />
    </QueryClientProvider>
  );
}

describe("HealthWidget", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:8001";
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows a loading state while the health request is pending", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => {}))
    );

    renderWidget();

    expect(screen.getByText("Checking backend…")).toBeTruthy();
  });

  it("shows the backend and database as healthy on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            status: "ok",
            service: "insightflow-backend",
            database: "ok",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    renderWidget();

    expect(await screen.findByText("Backend: ok")).toBeTruthy();
    expect(screen.getByText("· Database: ok")).toBeTruthy();
    expect(fetch).toHaveBeenCalledWith("http://localhost:8001/api/health");
  });

  it("shows the backend error when the health endpoint fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ detail: "Backend unavailable" }), {
          status: 503,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    renderWidget();

    expect(await screen.findByText("Backend unavailable")).toBeTruthy();
    await waitFor(() => {
      expect(screen.queryByText("Checking backend…")).toBeNull();
    });
  });
});
