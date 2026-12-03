import { afterEach, describe, expect, it, vi } from "vitest";
import { apiBaseUrl, apiGet, apiUpload } from "@/lib/api";

describe("API client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sends authenticated requests to the configured API", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "dataset-1" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiGet<{ id: string }>("/datasets")).resolves.toEqual({
      id: "dataset-1",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      `${apiBaseUrl}/api/datasets`,
      expect.objectContaining({ credentials: "include" })
    );
  });

  it("does not override the multipart boundary for uploads", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "dataset-1" }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    await apiUpload("/datasets", new File(["a,b\n1,2"], "sample.csv"));

    const request = fetchMock.mock.calls[0][1] as RequestInit;
    expect(request.body).toBeInstanceOf(FormData);
    expect(new Headers(request.headers).has("Content-Type")).toBe(false);
  });

  it("surfaces API validation errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ detail: "Only CSV and XLSX files are supported" }), {
          status: 415,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    await expect(apiGet("/datasets")).rejects.toMatchObject({
      message: "Only CSV and XLSX files are supported",
      status: 415,
    });
  });
});
