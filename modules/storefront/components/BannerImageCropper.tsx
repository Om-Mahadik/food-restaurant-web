"use client";

import Cropper from "react-easy-crop";
import type { Area, Point } from "react-easy-crop";
import {
  X,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Crop,
  RotateCcw as ResetIcon,
  Loader2,
} from "lucide-react";

type Props = {
  image: string;
  imageNumber: number;
  remaining: number;
  crop: Point;
  zoom: number;
  rotation: number;
  saving: boolean;
  croppedAreaPixels: Area | null;
  onCropChange: (point: Point) => void;
  onZoomChange: (zoom: number) => void;
  onRotationChange: (rotation: number) => void;
  onCropComplete: (_: Area, pixels: Area) => void;
  onCancel: () => void;
  onSave: () => void;
};

export default function BannerImageCropper({
  image,
  imageNumber,
  remaining,
  crop,
  zoom,
  rotation,
  saving,
  croppedAreaPixels,
  onCropChange,
  onZoomChange,
  onRotationChange,
  onCropComplete,
  onCancel,
  onSave,
}: Props) {
  const reset = () => {
    onCropChange({ x: 0, y: 0 });
    onZoomChange(1);
    onRotationChange(0);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 sm:p-5">
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-white sm:h-auto sm:max-h-[94dvh] sm:max-w-[760px] sm:rounded-2xl sm:shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#EEEEEE] px-4 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-[#171717]">
              Edit banner image
            </h2>
            <p className="mt-1 text-xs text-[#888888]">
              Image {imageNumber} · {remaining} remaining
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F5F5] text-[#555555] transition hover:bg-[#EEEEEE] disabled:opacity-50"
            aria-label="Close editor"
          >
            <X size={19} />
          </button>
        </div>

        {/* Crop area */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 sm:p-6">
          <div className="relative min-h-[260px] flex-1 overflow-hidden rounded-xl bg-[#171717] sm:min-h-[360px] sm:flex-none sm:h-[360px]">
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={16 / 10}
              onCropChange={onCropChange}
              onZoomChange={onZoomChange}
              onRotationChange={onRotationChange}
              onCropComplete={onCropComplete}
              minZoom={1}
              maxZoom={3}
              restrictPosition
            />
          </div>

          {/* Rotation controls */}
          <div className="mt-5">
            <p className="mb-3 text-xs font-semibold text-[#555555]">
              ROTATE IMAGE
            </p>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onRotationChange((rotation - 90 + 360) % 360)}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#EAEAEA] bg-white text-sm font-medium text-[#333333] active:bg-[#F5F5F5]"
              >
                <RotateCcw size={17} />
                Left
              </button>

              <button
                type="button"
                onClick={reset}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#EAEAEA] bg-white text-sm font-medium text-[#333333] active:bg-[#F5F5F5]"
              >
                <ResetIcon size={16} />
                Reset
              </button>

              <button
                type="button"
                onClick={() => onRotationChange((rotation + 90) % 360)}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#EAEAEA] bg-white text-sm font-medium text-[#333333] active:bg-[#F5F5F5]"
              >
                <RotateCw size={17} />
                Right
              </button>
            </div>
          </div>

          {/* Zoom controls */}
          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold text-[#555555]">ZOOM</p>
              <span className="text-xs font-medium tabular-nums text-[#777777]">
                {zoom.toFixed(1)}x
              </span>
            </div>

            <div className="flex items-center gap-3">
              <ZoomOut size={19} className="shrink-0 text-[#888888]" />

              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(event) => onZoomChange(Number(event.target.value))}
                className="w-full cursor-pointer accent-[#E76F3C]"
              />

              <ZoomIn size={19} className="shrink-0 text-[#888888]" />
            </div>
          </div>

          {/* Hint */}
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#FFF8F4] p-3 text-xs leading-relaxed text-[#A65A35]">
            <Crop size={16} className="mt-0.5 shrink-0" />
            <span>
              Drag the image to reposition it. Rotate and zoom until the preview
              looks right. Your banner will be saved in 16:10 format.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#EEEEEE] bg-white p-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="min-h-[46px] rounded-xl border border-[#E5E5E5] px-6 text-sm font-medium text-[#555555] hover:bg-[#F8F8F8] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={saving || !croppedAreaPixels}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#111111] px-6 text-sm font-medium text-white hover:bg-[#333333] disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Crop size={16} />
            )}

            {saving
              ? "Processing..."
              : remaining > 1
                ? "Save & Next"
                : "Save Crop"}
          </button>
        </div>
      </div>
    </div>
  );
}
