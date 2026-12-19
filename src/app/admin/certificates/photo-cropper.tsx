"use client";

import { useEffect, useState } from "react";
import Cropper, { type Area, type Point } from "react-easy-crop";

/** Longest side of the cropped photo, in px. Plenty for an ≈ 16mm card photo and the A4 report. */
const OUTPUT_MAX_PX = 1600;
const OUTPUT_QUALITY = 0.9;
/** Longest side of the working canvas (keeps 16:9 photos under ~16 megapixels for mobile browsers). */
const WORK_MAX_PX = 4096;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read this image."));
    img.src = src;
  });
}

/** Draws the chosen area (after rotation) onto a canvas and returns it as a JPEG file on a white background. */
export async function cropToFile(src: string, area: Area, rotation: number, baseName: string): Promise<File> {
  const img = await loadImage(src);
  const rad = (rotation * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  // Size of the whole image once rotated; react-easy-crop's pixel area is measured in that space.
  const rotW = img.naturalWidth * cos + img.naturalHeight * sin;
  const rotH = img.naturalWidth * sin + img.naturalHeight * cos;

  // Work on a scaled-down copy: phones (iPhone especially) refuse canvases much over ~16 megapixels.
  const pre = Math.min(1, WORK_MAX_PX / Math.max(rotW, rotH));
  const rotated = document.createElement("canvas");
  rotated.width = Math.round(rotW * pre);
  rotated.height = Math.round(rotH * pre);
  const rctx = rotated.getContext("2d");
  if (!rctx) throw new Error("Your browser cannot crop images.");
  rctx.fillStyle = "#ffffff";
  rctx.fillRect(0, 0, rotated.width, rotated.height);
  rctx.translate(rotated.width / 2, rotated.height / 2);
  rctx.rotate(rad);
  rctx.scale(pre, pre);
  rctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  // The crop area is in full-size pixels; map it onto the scaled copy.
  const box = { x: area.x * pre, y: area.y * pre, w: area.width * pre, h: area.height * pre };
  const scale = Math.min(1, OUTPUT_MAX_PX / Math.max(box.w, box.h));
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.round(box.w * scale));
  out.height = Math.max(1, Math.round(box.h * scale));
  const octx = out.getContext("2d");
  if (!octx) throw new Error("Your browser cannot crop images.");
  octx.fillStyle = "#ffffff";
  octx.fillRect(0, 0, out.width, out.height);
  octx.imageSmoothingQuality = "high";
  octx.drawImage(rotated, box.x, box.y, box.w, box.h, 0, 0, out.width, out.height);

  const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/jpeg", OUTPUT_QUALITY));
  if (!blob) throw new Error("Could not crop this image.");
  const name = `${baseName.replace(/\.[^.]+$/, "") || "photo"}-cropped.jpg`;
  return new File([blob], name, { type: "image/jpeg" });
}

/**
 * Full-screen crop window: square frame (matches the card's photo box), drag to move,
 * zoom slider, rotate 90°. Calls onCrop with the cropped file, onUseFull to keep the
 * original, or onCancel to drop the selection.
 */
export function PhotoCropper({
  src,
  fileName,
  allowFull,
  onCrop,
  onUseFull,
  onCancel,
  aspect = 1,
  hint = "Drag to move, zoom in so the gemstone fills the square. This is how it will sit in the card's photo box.",
}: {
  src: string;
  fileName: string;
  /** False when the original is over the upload limit, so only the cropped version can be used. */
  allowFull: boolean;
  onCrop: (file: File) => void;
  onUseFull: () => void;
  onCancel: () => void;
  /** Width ÷ height of the crop frame (1 = square card photo, 3/4 = catalogue item, 3/2 = category cover). */
  aspect?: number;
  hint?: string;
}) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [area, setArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onCancel]);

  async function apply() {
    if (!area) return;
    setBusy(true);
    setError(null);
    try {
      onCrop(await cropToFile(src, area, rotation, fileName));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not crop this image.");
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="crop-title">
      <div className="flex w-full max-w-xl flex-col gap-4 rounded-lg bg-white p-5 shadow-xl">
        <div>
          <h2 id="crop-title" className="font-semibold">
            Crop photo
          </h2>
          <p className="text-sm text-muted">{hint}</p>
        </div>

        <div className="relative h-80 w-full overflow-hidden rounded-md bg-gray-900">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={aspect}
            minZoom={1}
            maxZoom={6}
            zoomSpeed={0.3}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="crop-zoom" className="text-sm font-medium">
            Zoom
          </label>
          <input
            id="crop-zoom"
            type="range"
            min={1}
            max={6}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="min-w-40 flex-1"
          />
          <button type="button" className="btn-secondary" onClick={() => setRotation((r) => (r + 90) % 360)}>
            Rotate 90°
          </button>
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          {allowFull && (
            <button type="button" className="btn-secondary" onClick={onUseFull} disabled={busy}>
              Use full photo
            </button>
          )}
          <button type="button" className="btn-primary" onClick={apply} disabled={busy || !area}>
            {busy ? "Cropping…" : "Use cropped photo"}
          </button>
        </div>
      </div>
    </div>
  );
}
