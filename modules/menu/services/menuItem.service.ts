import { api } from "@/lib/api";

import type {
  CreateMenuItemPayload,
  MenuItemResponse,
  MenuItemsResponse,
  UpdateMenuItemPayload,
} from "../types/menuItem";

function menuItemEndpoint(tenantSlug: string) {
  return `/manage/${tenantSlug}/menu-items`;
}

export async function getMenuItems(
  tenantSlug: string,
  token: string,
): Promise<MenuItemsResponse> {
  return api<MenuItemsResponse>(menuItemEndpoint(tenantSlug), {
    method: "GET",
    token,
  });
}

export async function getMenuItemById(
  tenantSlug: string,
  menuItemId: string,
  token: string,
): Promise<MenuItemResponse> {
  return api<MenuItemResponse>(
    `${menuItemEndpoint(tenantSlug)}/${menuItemId}`,
    {
      method: "GET",
      token,
    },
  );
}

export async function createMenuItem(
  tenantSlug: string,
  payload: CreateMenuItemPayload,
  token: string,
): Promise<MenuItemResponse> {
  return api<MenuItemResponse>(menuItemEndpoint(tenantSlug), {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export async function updateMenuItem(
  tenantSlug: string,
  menuItemId: string,
  payload: UpdateMenuItemPayload,
  token: string,
): Promise<MenuItemResponse> {
  return api<MenuItemResponse>(
    `${menuItemEndpoint(tenantSlug)}/${menuItemId}`,
    {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteMenuItem(
  tenantSlug: string,
  menuItemId: string,
  token: string,
): Promise<{ success: boolean; message: string }> {
  return api<{ success: boolean; message: string }>(
    `${menuItemEndpoint(tenantSlug)}/${menuItemId}`,
    {
      method: "DELETE",
      token,
    },
  );
}
