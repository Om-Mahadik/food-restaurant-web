export type QRViewMode = "grid" | "list";

export function buildTableQrUrl(tenantSlug: string, qrToken: string): string {
  const customerAppUrl = (
    process.env.NEXT_PUBLIC_CUSTOMER_APP_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  return `${customerAppUrl}/${tenantSlug}/table/${qrToken}`;
}
