"use client";

import { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Download, QrCode } from "lucide-react";

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  downloadName?: string;
  showDownload?: boolean;
}

export function QRCodeDisplay({
  value,
  size = 200,
  downloadName = "qr-code",
  showDownload = true,
}: QRCodeDisplayProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    generateQR();
  }, [value, size]);

  async function generateQR() {
    try {
      const url = await QRCode.toDataURL(value, {
        width: size,
        margin: 2,
        color: {
          dark: "#1A1A1A",
          light: "#FFFFFF",
        },
      });
      setQrDataUrl(url);
    } catch {
      console.error("QR code generation failed");
    }
  }

  function downloadQR() {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${downloadName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  if (!qrDataUrl) {
    return (
      <div
        className="flex items-center justify-center bg-wedding-light rounded-xl"
        style={{ width: size, height: size }}
      >
        <QrCode className="w-8 h-8 text-gold-400 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="p-4 bg-white rounded-xl shadow-soft">
        <img
          src={qrDataUrl}
          alt="QR Code"
          width={size}
          height={size}
          className="rounded-lg"
        />
      </div>
      {showDownload && (
        <button
          onClick={downloadQR}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gold-600 hover:text-gold-700 hover:bg-gold-100 rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          PNG İndir
        </button>
      )}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
}

