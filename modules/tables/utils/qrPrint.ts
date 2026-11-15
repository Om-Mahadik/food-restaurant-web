import QRCode from "qrcode";

import type { Table } from "../types/table";
import { buildTableQrUrl } from "../types/qr";

export async function generateQrDataUrl(
  tenantSlug: string,
  table: Table,
): Promise<string> {
  const qrUrl = buildTableQrUrl(tenantSlug, table.qrToken);

  return QRCode.toDataURL(qrUrl, {
    width: 600,
    margin: 3,
    errorCorrectionLevel: "M",
    color: {
      dark: "#111111",
      light: "#FFFFFF",
    },
  });
}

export async function printAllQrCodes(tenantSlug: string, tables: Table[]) {
  const printableTables = tables.filter(
    (table) => table.qrEnabled && table.isActive && table.qrToken,
  );

  if (printableTables.length === 0) {
    return;
  }

  const qrEntries = await Promise.all(
    printableTables.map(async (table) => ({
      table,
      qrDataUrl: await generateQrDataUrl(tenantSlug, table),
    })),
  );

  const printWindow = window.open("", "_blank", "width=1000,height=800");

  if (!printWindow) {
    throw new Error(
      "Unable to open print window. Please allow pop-ups for this site.",
    );
  }

  const cards = qrEntries
    .map(
      ({ table, qrDataUrl }) => `
        <div class="qr-card">
          <img
            src="${qrDataUrl}"
            alt="${escapeHtml(table.tableCode)} QR Code"
          />

          <div class="table-name">
            ${escapeHtml(table.name || table.tableCode)}
          </div>

          <div class="table-code">
            ${escapeHtml(table.tableCode)}
          </div>

          <div class="zone">
            ${escapeHtml(table.zone?.name || "Unassigned")}
          </div>

          <div class="instruction">
            Scan to view menu & order
          </div>
        </div>
      `,
    )
    .join("");

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Table QR Codes</title>

        <style>
          * {
            box-sizing: border-box;
          }

          @page {
            size: A4;
            margin: 12mm;
          }

          body {
            margin: 0;
            background: white;
            color: #111;
            font-family: Arial, Helvetica, sans-serif;
          }

          .header {
            text-align: center;
            margin-bottom: 24px;
          }

          .title {
            font-size: 22px;
            font-weight: 700;
            margin-bottom: 5px;
          }

          .subtitle {
            font-size: 12px;
            color: #777;
          }

          .grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 18px;
          }

          .qr-card {
            break-inside: avoid;
            page-break-inside: avoid;

            min-height: 350px;

            border: 1px solid #dddddd;
            border-radius: 12px;

            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;

            padding: 22px;
            text-align: center;
          }

          .qr-card img {
            width: 220px;
            height: 220px;
            object-fit: contain;
          }

          .table-name {
            margin-top: 15px;
            font-size: 18px;
            font-weight: 700;
          }

          .table-code {
            margin-top: 3px;
            font-size: 10px;
            color: #999;
          }

          .zone {
            margin-top: 6px;
            font-size: 11px;
            color: #666;
          }

          .instruction {
            margin-top: 12px;
            font-size: 10px;
            color: #999;
          }

          @media print {
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            .qr-card {
              border-color: #dddddd;
            }
          }
        </style>
      </head>

      <body>
        <div class="header">
          <div class="title">
            Table QR Codes
          </div>

          <div class="subtitle">
            ${printableTables.length} active table ${
              printableTables.length === 1 ? "QR code" : "QR codes"
            }
          </div>
        </div>

        <div class="grid">
          ${cards}
        </div>
      </body>
    </html>
  `);

  printWindow.document.close();

  printWindow.onload = () => {
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
    }, 250);
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
