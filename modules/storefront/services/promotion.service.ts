import { api } from "@/lib/api";
import type {
  Promotion,
  PromotionPayload,
  PromotionResponse,
} from "../types/promotion";

const promotionEndpoint = (tenantSlug: string) =>
  `/manage/${tenantSlug}/promotions`;

export async function getPromotions(tenantSlug: string, token: string) {
  return api<PromotionResponse>(promotionEndpoint(tenantSlug), {
    method: "GET",
    token,
  });
}

export async function createPromotion(
  tenantSlug: string,
  payload: PromotionPayload,
  token: string,
) {
  return api<PromotionResponse>(promotionEndpoint(tenantSlug), {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export async function updatePromotion(
  tenantSlug: string,
  promotionId: string,
  payload: Partial<PromotionPayload>,
  token: string,
) {
  return api<PromotionResponse>(
    `${promotionEndpoint(tenantSlug)}/${promotionId}`,
    {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    },
  );
}

export async function togglePromotionStatus(
  tenantSlug: string,
  promotionId: string,
  isActive: boolean,
  token: string,
) {
  return api<PromotionResponse>(
    `${promotionEndpoint(tenantSlug)}/${promotionId}/status`,
    {
      method: "PATCH",
      token,
      body: JSON.stringify({ isActive }),
    },
  );
}

export async function uploadPromotionBanner(
  tenantSlug: string,
  promotionId: string,
  payload: FormData,
  token: string,
) {
  return api<PromotionResponse>(
    `${promotionEndpoint(tenantSlug)}/${promotionId}/banner`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function deletePromotionBanner(
  tenantSlug: string,
  promotionId: string,
  token: string,
) {
  return api<PromotionResponse>(
    `${promotionEndpoint(tenantSlug)}/${promotionId}/banner`,
    {
      method: "DELETE",
      token,
    },
  );
}

export async function deletePromotion(
  tenantSlug: string,
  promotionId: string,
  token: string,
) {
  return api<{ success: boolean; message: string }>(
    `${promotionEndpoint(tenantSlug)}/${promotionId}`,
    {
      method: "DELETE",
      token,
    },
  );
}
