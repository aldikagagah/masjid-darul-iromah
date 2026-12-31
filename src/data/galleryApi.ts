import { apiFetch, getApiBaseUrl } from "@/lib/api";
import { IGalleryImage } from "@/types";

const isGalleryImage = (value: unknown): value is IGalleryImage => {
  if (typeof value !== "object" || value === null) return false;
  const image = value as Record<string, unknown>;
  return (
    typeof image.id === "string" &&
    typeof image.url === "string" &&
    typeof image.alt === "string" &&
    (image.caption === undefined || typeof image.caption === "string")
  );
};

export async function getGalleryFromApi(): Promise<IGalleryImage[]> {
  const images = await apiFetch<unknown[]>("gallery");
  if (!Array.isArray(images) || !images.every(isGalleryImage)) {
    throw new Error("Respons galeri backend tidak sesuai contract");
  }
  return images;
}

export async function uploadGalleryImage(
  file: File,
  token: string
): Promise<{ url: string }> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi");

  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${baseUrl}/gallery/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
  const payload: unknown = await response.json();
  if (!response.ok) {
    throw new Error(
      typeof payload === "object" &&
        payload !== null &&
        "error" in payload &&
        typeof payload.error === "string"
        ? payload.error
        : "Upload galeri gagal"
    );
  }
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null ||
    !("url" in payload.data) ||
    typeof payload.data.url !== "string"
  ) {
    throw new Error("Respons upload galeri tidak valid");
  }
  return { url: payload.data.url };
}
