"use client";
import { useEffect, useRef, useState } from "react";
export function Scan({ onRead }: { onRead: (text: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false),
    [error, setError] = useState("");
  const callback = useRef(onRead);
  useEffect(() => {
    callback.current = onRead;
  }, [onRead]);
  useEffect(() => {
    if (!open) return;
    let stopped = false,
      stream: MediaStream | undefined,
      timer: number | undefined;
    const player = video.current!;
    const stop = () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
      player.srcObject = null;
    };
    function hide() {
      if (document.hidden) {
        stop();
        setOpen(false);
      }
    }
    document.addEventListener("visibilitychange", hide);
    function failed() {
      if (stopped) return;
      stop();
      setOpen(false);
      setError(
        "Camera unavailable. Check camera permission or paste the ticket code.",
      );
    }
    async function start() {
      const { default: decode } = await import("jsqr");
      if (stopped) return;
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      if (stopped) {
        stop();
        return;
      }
      player.srcObject = stream;
      await player.play();
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      function read() {
        if (stopped) return;
        try {
          if (player.readyState >= 2 && player.videoWidth) {
            const scale = Math.min(
              1,
              800 / Math.max(player.videoWidth, player.videoHeight),
            );
            const w = (canvas.width = Math.round(player.videoWidth * scale));
            const h = (canvas.height = Math.round(player.videoHeight * scale));
            ctx.drawImage(player, 0, 0, w, h);
            const code = decode(ctx.getImageData(0, 0, w, h).data, w, h, {
              inversionAttempts: "dontInvert",
            });
            if (code) {
              stop();
              setOpen(false);
              callback.current(code.data);
              return;
            }
          }
          timer = window.setTimeout(read, 220);
        } catch {
          failed();
        }
      }
      read();
    }
    start().catch(failed);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", hide);
    };
  }, [open]);
  return (
    <div>
      {open && (
        <>
          <video
            ref={video}
            muted
            playsInline
            aria-label="Ticket camera"
            style={{ width: "100%", borderRadius: 12 }}
          />
          <small>Show one QR code. Frames stay in this browser.</small>
        </>
      )}
      <button
        className="outline"
        onClick={() => {
          setError("");
          setOpen(!open);
        }}
      >
        {open ? "Stop camera" : "Scan ticket QR"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
