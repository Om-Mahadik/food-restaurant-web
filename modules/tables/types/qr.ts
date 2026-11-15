export type QRViewMode = "grid" | "list";

export function buildTableQrUrl(tenantSlug: string, qrToken: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/${tenantSlug}/table/${qrToken}`;
  }

  return `/${tenantSlug}/table/${qrToken}`;
}
