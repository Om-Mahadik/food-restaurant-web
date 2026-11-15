export type TenantStatus = "active" | "inactive";

export interface Tenant {
  _id: string;
  name: string;
  slug: string;
  databaseName: string;
  status: TenantStatus;
}
