import { api } from "@/lib/api";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    staff: {
      id: string;
      name: string;
      email: string;
      role: string;
    };
    tenant: {
      id: string;
      name: string;
    };
  };
}

export interface CurrentStaffResponse {
  success: boolean;
  data: {
    staff: {
      id: string;
      name: string;
      email: string;
      phone?: string;
      role: string;
    };
    tenant: {
      id: string;
      name: string;
      slug: string;
    };
  };
}

export async function login(tenantSlug: string, payload: LoginPayload) {
  return api<LoginResponse>(`/auth/${encodeURIComponent(tenantSlug)}/login`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getCurrentStaff(tenantSlug: string, token: string) {
  return api<CurrentStaffResponse>(
    `/auth/${encodeURIComponent(tenantSlug)}/me`,
    {
      method: "GET",
      token,
    },
  );
}
