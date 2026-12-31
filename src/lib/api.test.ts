import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./api";

describe("apiFetch", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("mengambil data dari envelope API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ data: [{ id: "1" }] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    await expect(apiFetch("articles", {}, "http://localhost:8080/api/v1")).resolves.toEqual([
      { id: "1" },
    ]);
  });

  it("mengubah respons backend yang gagal menjadi ApiError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Tidak ditemukan" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    await expect(apiFetch("articles", {}, "http://localhost:8080/api/v1")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      message: "Tidak ditemukan",
    });
  });

  it("menolak format envelope yang tidak valid", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify([{ id: "1" }]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    await expect(apiFetch("articles", {}, "http://localhost:8080/api/v1")).rejects.toMatchObject({
      status: 502,
    });
  });
});

