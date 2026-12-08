import { api } from "@/lib/api";

export type TableSessionStatus = "pending" | "active" | "closed";

export interface TableSession {
  id: string;
  sessionToken: string;
  pin: string;
  status: TableSessionStatus;
  verifiedAt?: string;
  createdAt?: string;
}

interface CreateSessionResponse {
  success: boolean;
  message: string;
  data: {
    table: {
      id: string;
      tableCode: string;
      name?: string;
      status: string;
    };
    session: TableSession;
  };
}

interface CurrentSessionResponse {
  success: boolean;
  data: {
    session: TableSession;
  };
}

function sessionEndpoint(tenantSlug: string) {
  return `/manage/${tenantSlug}/session`;
}

export async function createTableSession(
  tenantSlug: string,
  tableId: string,
  token: string,
): Promise<CreateSessionResponse> {
  return api<CreateSessionResponse>(`${sessionEndpoint(tenantSlug)}/create`, {
    method: "POST",
    token,
    body: JSON.stringify({ tableId }),
  });
}

export async function getCurrentTableSession(
  tenantSlug: string,
  tableId: string,
  token: string,
): Promise<CurrentSessionResponse> {
  return api<CurrentSessionResponse>(
    `${sessionEndpoint(tenantSlug)}/current/${tableId}`,
    {
      method: "GET",
      token,
    },
  );
}
