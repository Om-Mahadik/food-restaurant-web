import { api } from "@/lib/api";
import type {
  Banner,
  BannerResponse,
  SingleBannerResponse,
} from "../types/banner";

const bannerEndpoint = (tenantSlug: string) => `/manage/${tenantSlug}/banners`;

export async function getBanners(tenantSlug: string, token: string) {
  return api<BannerResponse>(bannerEndpoint(tenantSlug), {
    method: "GET",
    token,
  });
}

export async function uploadBanner(
  tenantSlug: string,
  payload: FormData,
  token: string,
) {
  return api<SingleBannerResponse>(bannerEndpoint(tenantSlug), {
    method: "POST",
    token,
    body: payload,
  });
}

export async function toggleBannerStatus(
  tenantSlug: string,
  bannerId: string,
  isActive: boolean,
  token: string,
) {
  return api<SingleBannerResponse>(
    `${bannerEndpoint(tenantSlug)}/${bannerId}/status`,
    {
      method: "PATCH",
      token,
      body: JSON.stringify({ isActive }),
    },
  );
}

export async function reorderBanners(
  tenantSlug: string,
  bannerIds: string[],
  token: string,
) {
  return api<BannerResponse>(`${bannerEndpoint(tenantSlug)}/reorder`, {
    method: "PATCH",
    token,
    body: JSON.stringify({ bannerIds }),
  });
}

export async function deleteBanner(
  tenantSlug: string,
  bannerId: string,
  token: string,
) {
  return api<{ success: boolean; message: string }>(
    `${bannerEndpoint(tenantSlug)}/${bannerId}`,
    {
      method: "DELETE",
      token,
    },
  );
}
