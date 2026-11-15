import { api } from "@/lib/api";

import type { CategoriesResponse, CategoryResponse } from "../types/category";

function categoryEndpoint(tenantSlug: string) {
  return `/manage/${tenantSlug}/categories`;
}

export async function getCategories(
  tenantSlug: string,
  token: string,
): Promise<CategoriesResponse> {
  return api<CategoriesResponse>(categoryEndpoint(tenantSlug), {
    method: "GET",
    token,
  });
}

export async function getCategoryById(
  tenantSlug: string,
  categoryId: string,
  token: string,
): Promise<CategoryResponse> {
  return api<CategoryResponse>(
    `${categoryEndpoint(tenantSlug)}/${categoryId}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function createCategory(
  tenantSlug: string,
  payload: FormData,
  token: string,
): Promise<CategoryResponse> {
  return api<CategoryResponse>(categoryEndpoint(tenantSlug), {
    method: "POST",
    token,
    body: payload,
  });
}

export async function updateCategory(
  tenantSlug: string,
  categoryId: string,
  payload: FormData,
  token: string,
): Promise<CategoryResponse> {
  return api<CategoryResponse>(
    `${categoryEndpoint(tenantSlug)}/${categoryId}`,
    {
      method: "PUT",
      token,
      body: payload,
    },
  );
}

export async function deleteCategory(
  tenantSlug: string,
  categoryId: string,
  token: string,
  deleteItems?: boolean,
): Promise<{
  success: boolean;
  message: string;
  data?: {
    deletedMenuItems?: number;
    unassignedMenuItems?: number;
  };
}> {
  const endpoint = `${categoryEndpoint(tenantSlug)}/${categoryId}`;

  const url =
    deleteItems === undefined
      ? endpoint
      : `${endpoint}?deleteItems=${deleteItems}`;

  return api<{
    success: boolean;
    message: string;
    data?: {
      deletedMenuItems?: number;
      unassignedMenuItems?: number;
    };
  }>(url, {
    method: "DELETE",
    token,
  });
}
