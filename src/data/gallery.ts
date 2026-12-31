import { getGallery as getMockGallery } from "@/data/mockApi";
import { getGalleryFromApi } from "@/data/galleryApi";
import { getApiBaseUrl } from "@/lib/api";
import { IGalleryImage } from "@/types";

export async function getGallery(): Promise<IGalleryImage[]> {
  if (!getApiBaseUrl()) return getMockGallery();
  return getGalleryFromApi();
}
