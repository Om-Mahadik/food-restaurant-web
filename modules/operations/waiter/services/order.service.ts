import { api } from "@/lib/api";

export interface CreateWaiterOrderItem {
  menuItemId: string;
  quantity: number;
  specialInstructions?: string;
}

export interface CreateWaiterOrderPayload {
  sessionId: string;
  items: CreateWaiterOrderItem[];
  customerNote?: string;
}

export type WaiterOrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "served"
  | "cancelled";

export interface WaiterOrder {
  _id: string;
  orderNumber: number;
  tableId: string;
  sessionId: string;
  source: "customer" | "waiter";
  status: WaiterOrderStatus;
  items: {
    _id: string;
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
    subtotal: number;
    specialInstructions?: string;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  customerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWaiterOrderResponse {
  success: boolean;
  message: string;
  data: WaiterOrder;
}

function orderEndpoint(tenantSlug: string) {
  return `/manage/${tenantSlug}/orders`;
}

export async function createWaiterOrder(
  tenantSlug: string,
  payload: CreateWaiterOrderPayload,
  token: string,
): Promise<CreateWaiterOrderResponse> {
  return api<CreateWaiterOrderResponse>(orderEndpoint(tenantSlug), {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}
