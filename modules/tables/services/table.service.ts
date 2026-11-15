import { api } from "@/lib/api";

import type {
  CreateTablePayload,
  TableResponse,
  TablesResponse,
  UpdateTablePayload,
} from "../types/table";

function tableEndpoint(tenantSlug: string) {
  return `/manage/${tenantSlug}/tables`;
}

export async function getTables(
  tenantSlug: string,
  token: string,
): Promise<TablesResponse> {
  return api<TablesResponse>(tableEndpoint(tenantSlug), {
    method: "GET",
    token,
  });
}

export async function getTableById(
  tenantSlug: string,
  tableId: string,
  token: string,
): Promise<TableResponse> {
  return api<TableResponse>(`${tableEndpoint(tenantSlug)}/${tableId}`, {
    method: "GET",
    token,
  });
}

export async function createTable(
  tenantSlug: string,
  payload: CreateTablePayload,
  token: string,
): Promise<TableResponse> {
  return api<TableResponse>(tableEndpoint(tenantSlug), {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export async function updateTable(
  tenantSlug: string,
  tableId: string,
  payload: UpdateTablePayload,
  token: string,
): Promise<TableResponse> {
  return api<TableResponse>(`${tableEndpoint(tenantSlug)}/${tableId}`, {
    method: "PUT",
    token,
    body: JSON.stringify(payload),
  });
}

export async function deleteTable(
  tenantSlug: string,
  tableId: string,
  token: string,
): Promise<{ success: boolean; message: string }> {
  return api<{ success: boolean; message: string }>(
    `${tableEndpoint(tenantSlug)}/${tableId}`,
    {
      method: "DELETE",
      token,
    },
  );
}

export async function regenerateQr(
  tenantSlug: string,
  tableId: string,
  token: string,
): Promise<TableResponse> {
  return api<TableResponse>(
    `${tableEndpoint(tenantSlug)}/${tableId}/regenerate-qr`,
    {
      method: "POST",
      token,
    },
  );
}
