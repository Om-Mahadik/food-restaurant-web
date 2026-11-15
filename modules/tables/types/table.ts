export type TableStatus = "available" | "occupied" | "reserved" | "maintenance";

export interface Zone {
  _id: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Table {
  _id: string;
  tableCode: string;
  name: string;
  zoneId: string;
  capacity: number;
  qrToken: string;
  qrEnabled: boolean;
  status: TableStatus;
  isActive: boolean;
  zone: Zone | null;
  createdAt: string;
  updatedAt: string;
}

export interface TablesResponse {
  success: boolean;
  data: Table[];
}

export interface TableResponse {
  success: boolean;
  message?: string;
  data: Table;
}

export interface CreateTablePayload {
  tableCode: string;
  name?: string;
  zoneId: string;
  capacity: number;
  qrEnabled?: boolean;
}

export interface UpdateTablePayload {
  tableCode?: string;
  name?: string;
  zoneId?: string;
  capacity?: number;
  qrEnabled?: boolean;
  isActive?: boolean;
}
