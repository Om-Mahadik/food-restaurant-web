"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, ExternalLink, Printer, X } from "lucide-react";
import QRCode from "qrcode";

import type { Table } from "../types/table";
import { buildTableQrUrl } from "../types/qr";

interface QrCodePreviewModalProps {
  table: Table | null;
  tenantSlug: string;
  onClose: () => void;
}

export default function QrCodePreviewModal({
  table,
  tenantSlug,
  onClose,
}: QrCodePreviewModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!table) {
      setQrDataUrl("");
      return;
    }

    const currentTable = table;
    let mounted = true;

    async function generate() {
      try {
        const url = buildTableQrUrl(tenantSlug, currentTable.qrToken);

        const dataUrl = await QRCode.toDataURL(url, {
          width: 600,
          margin: 3,
          errorCorrectionLevel: "M",
        });

        if (mounted) setQrDataUrl(dataUrl);
      } catch (error) {
        console.error("Failed to generate QR code:", error);
      }
    }

    generate();

    return () => {
      mounted = false;
    };
  }, [table, tenantSlug]);

  if (!table) return null;

  const currentTable: Table = table;
  const qrUrl = buildTableQrUrl(tenantSlug, currentTable.qrToken);

  async function copyUrl() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(qrUrl);
      } else {
        const textarea = document.createElement("textarea");

        textarea.value = qrUrl;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";

        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();

        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy QR URL:", error);
    }
  }

  function download() {
    if (!qrDataUrl) return;

    const link = document.createElement("a");

    link.href = qrDataUrl;
    link.download = `${currentTable.tableCode}-qr.png`;

    link.click();
  }

  function print() {
    if (!qrDataUrl) return;

    const printWindow = window.open("", "_blank", "width=700,height=800");

    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${currentTable.tableCode} QR Code</title>
          <style>
            body {
              margin: 0;
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              font-family: Arial, sans-serif;
              text-align: center;
            }

            img {
              width: 360px;
              height: 360px;
            }

            h1 {
              margin: 24px 0 6px;
              font-size: 26px;
            }

            p {
              margin: 0;
              color: #777;
            }
          </style>
        </head>

        <body>
          <div>
            <img src="${qrDataUrl}" alt="QR Code" />
            <h1>${currentTable.name || currentTable.tableCode}</h1>
            <p>${currentTable.zone?.name || "Unassigned"}</p>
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 p-5">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#EEEEEE] px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-[#1D1D1D]">
              Table QR Code
            </h2>

            <p className="mt-0.5 text-[11px] text-[#999999]">
              {currentTable.name || currentTable.tableCode} ·{" "}
              {currentTable.zone?.name || "Unassigned"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#999999] hover:bg-[#F4F4F4] hover:text-[#333333]"
          >
            <X size={16} />
          </button>
        </div>

        {/* QR */}
        <div className="flex flex-col items-center px-6 py-6">
          <div className="flex h-[280px] w-[280px] items-center justify-center rounded-xl border border-[#EEEEEE] bg-white p-4">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`${currentTable.tableCode} QR code`}
                className="h-full w-full"
              />
            ) : (
              <div className="h-full w-full animate-pulse rounded-lg bg-[#F5F5F5]" />
            )}
          </div>

          <h3 className="mt-5 text-base font-semibold text-[#222222]">
            {currentTable.name || currentTable.tableCode}
          </h3>

          <p className="mt-1 text-[11px] text-[#999999]">
            {currentTable.zone?.name || "Unassigned"} · {currentTable.capacity}{" "}
            {currentTable.capacity === 1 ? "seat" : "seats"}
          </p>

          {/* URL */}
          <div className="mt-5 w-full">
            <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#999999]">
              Customer URL
            </p>

            <div className="flex items-center gap-2 rounded-lg border border-[#E2E2E2] bg-[#FAFAFA] px-3 py-2.5">
              <p className="min-w-0 flex-1 truncate text-[11px] text-[#555555]">
                {qrUrl}
              </p>

              <button
                type="button"
                onClick={copyUrl}
                className="shrink-0 text-[#777777] hover:text-[#222222]"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#EEEEEE] px-5 py-4">
          <a
            href={qrUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#666666] hover:text-[#222222]"
          >
            <ExternalLink size={13} />
            Open link
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={download}
              disabled={!qrDataUrl}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E1E1E1] px-3 py-2 text-[11px] font-medium text-[#444444] hover:bg-[#F6F6F6]"
            >
              <Download size={13} />
              Download
            </button>

            <button
              type="button"
              onClick={print}
              disabled={!qrDataUrl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3 py-2 text-[11px] font-medium text-white hover:bg-[#252525]"
            >
              <Printer size={13} />
              Print
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
