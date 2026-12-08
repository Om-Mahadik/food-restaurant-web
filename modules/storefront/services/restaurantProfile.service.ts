import { api } from "@/lib/api";
import type {
  RestaurantProfileResponse,
  UpdateRestaurantProfilePayload,
} from "../types/restaurantProfile";

const profileEndpoint = (tenantSlug: string) =>
  `/manage/${tenantSlug}/restaurant-profile`;

export async function getRestaurantProfile(
  tenantSlug: string,
  token: string,
): Promise<RestaurantProfileResponse> {
  return api<RestaurantProfileResponse>(profileEndpoint(tenantSlug), {
    method: "GET",
    token,
  });
}

export async function updateRestaurantProfile(
  tenantSlug: string,
  payload: UpdateRestaurantProfilePayload,
  token: string,
): Promise<RestaurantProfileResponse> {
  return api<RestaurantProfileResponse>(profileEndpoint(tenantSlug), {
    method: "PUT",
    token,
    body: JSON.stringify(payload),
  });
}

export async function uploadRestaurantPhotos(
  tenantSlug: string,
  payload: FormData,
  token: string,
): Promise<RestaurantProfileResponse> {
  return api<RestaurantProfileResponse>(
    `${profileEndpoint(tenantSlug)}/photos`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function deleteRestaurantPhoto(
  tenantSlug: string,
  photoUrl: string,
  token: string,
): Promise<RestaurantProfileResponse> {
  return api<RestaurantProfileResponse>(
    `${profileEndpoint(tenantSlug)}/photos`,
    {
      method: "DELETE",
      token,
      body: JSON.stringify({ photoUrl }),
    },
  );
}

export interface TenantLogoResponse {
  success: boolean;
  message?: string;
  data: {
    _id: string;
    branding?: {
      logo?: string;
    };
  };
}

export async function uploadRestaurantLogo(
  tenantSlug: string,
  payload: FormData,
  token: string,
): Promise<TenantLogoResponse> {
  return api<TenantLogoResponse>(`/tenants/${tenantSlug}/logo`, {
    method: "PUT",
    token,
    body: payload,
  });
}

export async function getTenantDetails(
  tenantSlug: string,
  token: string,
): Promise<TenantLogoResponse> {
  return api<TenantLogoResponse>(`/tenants/${tenantSlug}`, {
    method: "GET",
    token,
  });
}
