"use client";
import qrcode from "qrcode-generator";
import { useMemo } from "react";
import { ticketPayload } from "../../shared/parking/ticket";
export function TicketQr({ id, mode = "D" }: { id: string; mode?: "D" | "A" }) {
  const qr = useMemo(() => {
    const code = qrcode(0, "M");
    code.addData(ticketPayload(id, mode));
    code.make();
    return code;
  }, [id, mode]);
  const n = qr.getModuleCount(),
    size = n + 8;
  const paths: string[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (qr.isDark(y, x))
        paths.push("M" + (x + 4) + " " + (y + 4) + "h1v1h-1z");
  return (
    <svg
      className="ticket-qr"
      viewBox={"0 0 " + size + " " + size}
      role="img"
      aria-label="Parking ticket QR, not a payment code"
      shapeRendering="crispEdges"
    >
      <rect width={size} height={size} fill="#fff" />
      <path d={paths.join(" ")} fill="#000" />
    </svg>
  );
}
