import { api } from "@/lib/api";

import type { Zone } from "../types/table";

export interface ZonesResponse {
  success: boolean;
  data: Zone[];
}

export interface ZoneResponse {
  success: boolean;
  message?: string;
  data: Zone;
}

export interface CreateZonePayload {
  name: string;
  description?: string;
  sortOrder?: number;
}

export interface UpdateZonePayload {
  name?: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
}

function zoneEndpoint(tenantSlug: string) {
  return `/manage/${tenantSlug}/zones`;
}

export async function getZones(
  tenantSlug: string,
  token: string,
): Promise<ZonesResponse> {
  return api<ZonesResponse>(zoneEndpoint(tenantSlug), {
    method: "GET",
    token,
  });
}

export async function getZoneById(
  tenantSlug: string,
  zoneId: string,
  token: string,
): Promise<ZoneResponse> {
  return api<ZoneResponse>(`${zoneEndpoint(tenantSlug)}/${zoneId}`, {
    method: "GET",
    token,
  });
}

export async function createZone(
  tenantSlug: string,
  payload: CreateZonePayload,
  token: string,
): Promise<ZoneResponse> {
  return api<ZoneResponse>(zoneEndpoint(tenantSlug), {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export async function updateZone(
  tenantSlug: string,
  zoneId: string,
  payload: UpdateZonePayload,
  token: string,
): Promise<ZoneResponse> {
  return api<ZoneResponse>(`${zoneEndpoint(tenantSlug)}/${zoneId}`, {
    method: "PUT",
    token,
    body: JSON.stringify(payload),
  });
}

export async function deleteZone(
  tenantSlug: string,
  zoneId: string,
  token: string,
): Promise<{ success: boolean; message: string }> {
  return api<{ success: boolean; message: string }>(
    `${zoneEndpoint(tenantSlug)}/${zoneId}`,
    {
      method: "DELETE",
      token,
    },
  );
}
