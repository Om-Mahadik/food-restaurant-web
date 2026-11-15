"use client";

import { useEffect, useRef, useState } from "react";
import {
  Download,
  MoreHorizontal,
  Printer,
  QrCode,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import QRCode from "qrcode";

import type { Table } from "../types/table";
import { buildTableQrUrl } from "../types/qr";

interface QrCodeCardProps {
  table: Table;
  tenantSlug: string;
  onView: (table: Table) => void;
  onRegenerate: (table: Table) => void;
}

export default function QrCodeCard({
  table,
  tenantSlug,
  onView,
  onRegenerate,
}: QrCodeCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [qrDataUrl, setQrDataUrl] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const qrUrl = buildTableQrUrl(tenantSlug, table.qrToken);

  useEffect(() => {
    let mounted = true;

    async function generateQr() {
      try {
        const dataUrl = await QRCode.toDataURL(qrUrl, {
          width: 320,
          margin: 2,
          errorCorrectionLevel: "M",
          color: {
            dark: "#111111",
            light: "#FFFFFF",
          },
        });

        if (mounted) {
          setQrDataUrl(dataUrl);
        }
      } catch (error) {
        console.error("Failed to generate QR:", error);
      }
    }

    generateQr();

    return () => {
      mounted = false;
    };
  }, [qrUrl]);

  function downloadQr() {
    if (!qrDataUrl) return;

    const link = document.createElement("a");

    link.href = qrDataUrl;
    link.download = `${table.tableCode}-qr.png`;

    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function printQr() {
    if (!qrDataUrl) return;

    const printWindow = window.open("", "_blank", "width=600,height=700");

    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${table.tableCode} QR Code</title>
          <style>
            * {
              box-sizing: border-box;
            }

            body {
              margin: 0;
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              font-family: Arial, sans-serif;
              background: white;
            }

            .card {
              width: 420px;
              text-align: center;
              padding: 32px;
            }

            img {
              width: 280px;
              height: 280px;
              object-fit: contain;
            }

            .table {
              margin-top: 22px;
              font-size: 24px;
              font-weight: 700;
              color: #111;
            }

            .zone {
              margin-top: 6px;
              font-size: 14px;
              color: #777;
            }
          </style>
        </head>

        <body>
          <div class="card">
            <img src="${qrDataUrl}" alt="QR Code" />

            <div class="table">
              ${table.name || table.tableCode}
            </div>

            <div class="zone">
              ${table.zone?.name || "Unassigned"}
            </div>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  }

  return (
    <div className="group relative overflow-hidden rounded-xl border border-[#E7E7E7] bg-white transition hover:border-[#D8D8D8] hover:shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between px-4 pt-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-[#1D1D1D]">
              {table.name || table.tableCode}
            </h3>

            <span
              className={[
                "rounded-full px-2 py-0.5 text-[9px] font-medium",
                table.qrEnabled
                  ? "bg-[#F1F7F2] text-[#4D8757]"
                  : "bg-[#F3F3F3] text-[#999999]",
              ].join(" ")}
            >
              {table.qrEnabled ? "Active" : "Disabled"}
            </span>
          </div>

          <p className="mt-0.5 text-[10px] text-[#999999]">
            {table.zone?.name || "Unassigned"} · {table.tableCode}
          </p>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#999999] transition hover:bg-[#F4F4F4] hover:text-[#333333]"
          >
            <MoreHorizontal size={16} strokeWidth={1.8} />
          </button>

          {menuOpen && (
            <>
              <button
                type="button"
                aria-label="Close menu"
                className="fixed inset-0 z-20 cursor-default"
                onClick={() => setMenuOpen(false)}
              />

              <div className="absolute right-0 top-8 z-30 w-40 rounded-lg border border-[#E5E5E5] bg-white p-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onView(table);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#444444] hover:bg-[#F5F5F5]"
                >
                  <ExternalLink size={13} />
                  View QR
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    downloadQr();
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#444444] hover:bg-[#F5F5F5]"
                >
                  <Download size={13} />
                  Download
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    printQr();
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#444444] hover:bg-[#F5F5F5]"
                >
                  <Printer size={13} />
                  Print
                </button>

                <div className="my-1 h-px bg-[#EEEEEE]" />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onRegenerate(table);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#D44A4A] hover:bg-[#FFF3F3]"
                >
                  <RefreshCw size={13} />
                  Regenerate QR
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* QR */}
      <button
        type="button"
        onClick={() => onView(table)}
        className="flex w-full items-center justify-center px-6 py-5"
      >
        <div className="flex h-[190px] w-[190px] items-center justify-center rounded-lg bg-white">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`${table.tableCode} QR code`}
              className="h-[170px] w-[170px]"
            />
          ) : (
            <div className="flex h-[170px] w-[170px] animate-pulse items-center justify-center rounded-lg bg-[#F5F5F5]">
              <QrCode size={28} className="text-[#CCCCCC]" />
            </div>
          )}
        </div>
      </button>

      {/* Footer */}
      <div className="border-t border-[#EEEEEE] px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-[#999999]">
            {table.qrEnabled ? "Ready to use" : "QR disabled"}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={downloadQr}
              disabled={!qrDataUrl || !table.qrEnabled}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#F4F4F4] px-2.5 py-1.5 text-[10px] font-medium text-[#555555] transition hover:bg-[#EDEDED] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={12} />
              Download
            </button>

            <button
              type="button"
              onClick={printQr}
              disabled={!qrDataUrl || !table.qrEnabled}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#111111] px-2.5 py-1.5 text-[10px] font-medium text-white transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Printer size={12} />
              Print
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
