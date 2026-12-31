export interface ApiEnvelope<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.BACKEND_API_URL ||
    ""
  ).replace(/\/+$/, "");
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  baseUrl = getApiBaseUrl()
): Promise<T> {
  if (!baseUrl) {
    throw new ApiError("NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi", 503);
  }

  const endpoint = `${baseUrl}/${path.replace(/^\/+/, "")}`;
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      ...options,
      headers,
      cache: "no-store",
    });
  } catch (error) {
    throw new ApiError("Tidak dapat terhubung ke backend", 0, error);
  }

  const contentType = response.headers.get("content-type") || "";
  const payload: unknown = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : `Backend mengembalikan status ${response.status}`;
    throw new ApiError(message, response.status, payload);
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload)
  ) {
    throw new ApiError("Format respons backend tidak valid", 502, payload);
  }

  return (payload as ApiEnvelope<T>).data;
}

