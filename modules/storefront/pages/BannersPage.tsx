"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import Cropper, { type Area, type Point } from "react-easy-crop";
import {
  ImagePlus,
  Upload,
  Trash2,
  Loader2,
  ArrowLeft,
  ArrowRight,
  X,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  Crop,
} from "lucide-react";

import { getToken } from "@/lib/auth/token";

import type { Banner } from "../types/banner";
import {
  getBanners,
  uploadBanner,
  toggleBannerStatus,
  reorderBanners,
  deleteBanner,
} from "../services/banner.service";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", reject);
    image.src = url;
  });
}

async function getCroppedImage(
  imageUrl: string,
  cropArea: Area,
  originalName: string,
): Promise<File> {
  const image = await createImage(imageUrl);
  const canvas = document.createElement("canvas");

  const outputWidth = Math.min(cropArea.width, 1920);
  const outputHeight = Math.round(outputWidth * (10 / 16));

  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not process this image.");
  }

  // Fill transparent areas with white before exporting to JPEG.
  context.fillStyle = "#FFFFFF";
  context.fillRect(0, 0, outputWidth, outputHeight);

  context.drawImage(
    image,
    cropArea.x,
    cropArea.y,
    cropArea.width,
    cropArea.height,
    0,
    0,
    outputWidth,
    outputHeight,
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error("Could not create the cropped image."));
      },
      "image/jpeg",
      0.88,
    );
  });

  const baseName = originalName.replace(/\.[^/.]+$/, "");

  return new File([blob], `${baseName}.jpg`, {
    type: "image/jpeg",
  });
}

export default function BannersPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cropSourceRef = useRef<string | null>(null);

  const [banners, setBanners] = useState<Banner[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const [cropQueue, setCropQueue] = useState<File[]>([]);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [savingCrop, setSavingCrop] = useState(false);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [updatingBanner, setUpdatingBanner] = useState<string | null>(null);
  const [deletingBanner, setDeletingBanner] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = getToken();

  const loadBanners = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await getBanners(tenantSlug, token);
      setBanners(response.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load banners.");
    } finally {
      setLoading(false);
    }
  }, [tenantSlug, token]);

  useEffect(() => {
    void loadBanners();
  }, [loadBanners]);

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));

      if (cropSourceRef.current) {
        URL.revokeObjectURL(cropSourceRef.current);
      }
    };
    // Object URLs are also revoked when their individual items are removed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (!selected.length) return;

    const validFiles = selected.filter((file) =>
      ["image/png", "image/jpeg", "image/webp"].includes(file.type),
    );

    const oversizedFiles = validFiles.filter(
      (file) => file.size > MAX_FILE_SIZE,
    );

    const acceptedFiles = validFiles.filter(
      (file) => file.size <= MAX_FILE_SIZE,
    );

    if (validFiles.length !== selected.length) {
      setError("Only PNG, JPG and WebP images are supported.");
    } else if (oversizedFiles.length) {
      setError("Each image must be 5 MB or smaller.");
    } else {
      setError("");
    }

    if (!acceptedFiles.length) return;

    setCropQueue(acceptedFiles);

    const sourceUrl = URL.createObjectURL(acceptedFiles[0]);
    cropSourceRef.current = sourceUrl;
    setCropSource(sourceUrl);

    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  };

  const handleCropComplete = useCallback((_: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleSaveCrop = async () => {
    if (!cropSource || !croppedAreaPixels || !cropQueue.length) {
      setError("Please adjust the crop before continuing.");
      return;
    }

    try {
      setSavingCrop(true);
      setError("");

      const croppedFile = await getCroppedImage(
        cropSource,
        croppedAreaPixels,
        cropQueue[0].name,
      );

      setPendingFiles((current) => [...current, croppedFile]);
      setPreviews((current) => [...current, URL.createObjectURL(croppedFile)]);

      URL.revokeObjectURL(cropSource);
      cropSourceRef.current = null;

      const remainingFiles = cropQueue.slice(1);
      setCropQueue(remainingFiles);

      if (remainingFiles.length) {
        const nextUrl = URL.createObjectURL(remainingFiles[0]);
        cropSourceRef.current = nextUrl;
        setCropSource(nextUrl);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCroppedAreaPixels(null);
      } else {
        setCropSource(null);
        setCroppedAreaPixels(null);
        setMessage("Images cropped successfully. Ready to upload.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to crop this image.",
      );
    } finally {
      setSavingCrop(false);
    }
  };

  const handleCancelCrop = () => {
    if (cropSource) {
      URL.revokeObjectURL(cropSource);
    }

    cropSourceRef.current = null;
    setCropSource(null);
    setCropQueue([]);
    setCroppedAreaPixels(null);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
  };

  const removePendingFile = (index: number) => {
    URL.revokeObjectURL(previews[index]);

    setPendingFiles((current) => current.filter((_, i) => i !== index));
    setPreviews((current) => current.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!pendingFiles.length || !token) {
      setError("Please crop images and log in again.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      let uploadedCount = 0;

      for (let index = 0; index < pendingFiles.length; index++) {
        const file = pendingFiles[index];
        const formData = new FormData();
        formData.append("image", file);

        await uploadBanner(tenantSlug, formData, token);

        URL.revokeObjectURL(previews[index]);

        setPendingFiles((current) => current.slice(1));
        setPreviews((current) => current.slice(1));

        uploadedCount++;
      }

      await loadBanners();

      setMessage(`${uploadedCount} banner(s) uploaded successfully.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload banners.",
      );

      await loadBanners();
    } finally {
      setUploading(false);
    }
  };

  const handleToggleStatus = async (banner: Banner) => {
    if (!token) return;

    try {
      setUpdatingBanner(banner._id);
      setError("");
      setMessage("");

      const response = await toggleBannerStatus(
        tenantSlug,
        banner._id,
        !banner.isActive,
        token,
      );

      setBanners((current) =>
        current.map((item) => (item._id === banner._id ? response.data : item)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update banner.");
    } finally {
      setUpdatingBanner(null);
    }
  };

  const handleDelete = async (bannerId: string) => {
    if (!token) return;

    if (!window.confirm("Are you sure you want to delete this banner?")) {
      return;
    }

    try {
      setDeletingBanner(bannerId);
      setError("");
      setMessage("");

      await deleteBanner(tenantSlug, bannerId, token);

      setBanners((current) =>
        current.filter((banner) => banner._id !== bannerId),
      );

      setMessage("Banner deleted successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete banner.");
    } finally {
      setDeletingBanner(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= banners.length || !token) {
      return;
    }

    const updated = [...banners];

    [updated[index], updated[targetIndex]] = [
      updated[targetIndex],
      updated[index],
    ];

    setBanners(updated);

    try {
      setSavingOrder(true);
      setError("");

      await reorderBanners(
        tenantSlug,
        updated.map((banner) => banner._id),
        token,
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reorder banners.",
      );

      await loadBanners();
    } finally {
      setSavingOrder(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1050px] space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111111]">
          Banners
        </h1>
        <p className="mt-1 text-sm text-[#888888]">
          Manage the images displayed in your restaurant's homepage hero slider.
        </p>
      </div>

      {/* UPLOAD SECTION */}
      <section className="rounded-xl border border-[#EAEAEA] bg-white">
        <div className="border-b border-[#EEEEEE] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#171717]">
            Upload Banners
          </h2>
          <p className="mt-1 text-xs text-[#888888]">
            Select images, crop them to fit your homepage and upload.
          </p>
        </div>

        <div className="p-5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
            onChange={handleSelectFiles}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || !!cropSource}
            className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#DADADA] bg-[#FAFAFA] py-10 text-[#888888] transition hover:border-[#E76F3C] hover:bg-[#FFF9F6] hover:text-[#E76F3C] disabled:opacity-50"
          >
            <ImagePlus size={28} />
            <span className="text-sm font-medium">
              Click to select banner images
            </span>
            <span className="text-xs">
              PNG, JPG or WebP · Maximum 5 MB per image
            </span>
          </button>

          {previews.length > 0 && (
            <>
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {previews.map((preview, index) => (
                  <div
                    key={preview}
                    className="overflow-hidden rounded-lg border border-dashed border-[#E76F3C]"
                  >
                    <div className="relative aspect-[16/10] bg-[#F5F5F5]">
                      <Image
                        src={preview}
                        alt="Cropped banner preview"
                        fill
                        unoptimized
                        className="object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removePendingFile(index)}
                        disabled={uploading}
                        title="Remove image"
                        className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-[#555555] shadow"
                      >
                        <X size={14} />
                      </button>

                      <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-1 text-[10px] text-white">
                        Cropped
                      </span>
                    </div>

                    <p className="truncate px-3 py-2 text-xs text-[#E76F3C]">
                      {pendingFiles[index]?.name}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="text-xs text-[#888888]">
                  {pendingFiles.length} image(s) ready
                </span>

                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading || !!cropSource}
                  className="flex items-center gap-2 rounded-lg bg-[#111111] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#333333] disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Upload size={14} />
                  )}
                  {uploading ? "Uploading..." : "Upload Banners"}
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* EXISTING BANNERS */}
      <section className="rounded-xl border border-[#EAEAEA] bg-white">
        <div className="flex items-center justify-between border-b border-[#EEEEEE] px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-[#171717]">
              Homepage Banners
            </h2>
            <p className="mt-1 text-xs text-[#888888]">
              Manage visibility and display order.
            </p>
          </div>

          <span className="rounded-full bg-[#F5F5F5] px-3 py-1 text-xs text-[#555555]">
            {banners.length} banners
          </span>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-[#888888]">
              <Loader2 size={18} className="mr-2 animate-spin" />
              Loading banners...
            </div>
          ) : banners.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ImagePlus size={32} className="text-[#CCCCCC]" />
              <p className="mt-3 text-sm font-medium text-[#555555]">
                No banners uploaded yet
              </p>
              <p className="mt-1 text-xs text-[#999999]">
                Upload images to showcase your restaurant on the homepage.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {banners.map((banner, index) => (
                <div
                  key={banner._id}
                  className="overflow-hidden rounded-lg border border-[#EEEEEE]"
                >
                  <div className="relative aspect-[16/10] bg-[#F5F5F5]">
                    <Image
                      src={banner.image}
                      alt={`Homepage banner ${index + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />

                    <span
                      className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-medium ${
                        banner.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-black/60 text-white"
                      }`}
                    >
                      {banner.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-3 py-3">
                    <div>
                      <p className="text-xs font-medium text-[#333333]">
                        Banner {index + 1}
                      </p>
                      <p className="mt-1 text-[10px] text-[#999999]">
                        Position {index + 1}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Move left"
                        disabled={index === 0 || savingOrder}
                        onClick={() => handleMove(index, -1)}
                        className="rounded-md p-2 text-[#888888] hover:bg-[#F5F5F5] disabled:opacity-30"
                      >
                        <ArrowLeft size={15} />
                      </button>

                      <button
                        type="button"
                        title="Move right"
                        disabled={index === banners.length - 1 || savingOrder}
                        onClick={() => handleMove(index, 1)}
                        className="rounded-md p-2 text-[#888888] hover:bg-[#F5F5F5] disabled:opacity-30"
                      >
                        <ArrowRight size={15} />
                      </button>

                      <button
                        type="button"
                        title={banner.isActive ? "Deactivate" : "Activate"}
                        disabled={updatingBanner === banner._id}
                        onClick={() => handleToggleStatus(banner)}
                        className="rounded-md p-2 text-[#888888] hover:bg-[#F5F5F5] disabled:opacity-50"
                      >
                        {updatingBanner === banner._id ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : banner.isActive ? (
                          <Eye size={15} />
                        ) : (
                          <EyeOff size={15} />
                        )}
                      </button>

                      <button
                        type="button"
                        title="Delete banner"
                        disabled={deletingBanner === banner._id}
                        onClick={() => handleDelete(banner._id)}
                        className="rounded-md p-2 text-[#AAAAAA] hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                      >
                        {deletingBanner === banner._id ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {(message || error) && (
        <p className={`text-sm ${error ? "text-red-600" : "text-green-700"}`}>
          {error || message}
        </p>
      )}

      {/* IMAGE CROPPER MODAL */}
      {cropSource && cropQueue.length > 0 && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 sm:p-6">
          <div className="w-full max-w-[720px] overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EEEEEE] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-[#171717]">
                  Crop banner image
                </h2>
                <p className="mt-1 text-xs text-[#888888]">
                  Image {pendingFiles.length + 1} · {cropQueue.length} remaining
                </p>
              </div>

              <button
                type="button"
                onClick={handleCancelCrop}
                disabled={savingCrop}
                className="rounded-lg p-2 text-[#888888] hover:bg-[#F5F5F5]"
                title="Cancel cropping"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-4 sm:p-5">
              <div className="relative h-[260px] overflow-hidden rounded-xl bg-[#171717] sm:h-[360px]">
                <Cropper
                  image={cropSource}
                  crop={crop}
                  zoom={zoom}
                  aspect={16 / 10}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={handleCropComplete}
                  minZoom={1}
                  maxZoom={3}
                  restrictPosition
                />
              </div>

              <div className="mt-5 flex items-center gap-3">
                <ZoomOut size={17} className="shrink-0 text-[#888888]" />
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.01}
                  value={zoom}
                  onChange={(event) => setZoom(Number(event.target.value))}
                  className="w-full accent-[#E76F3C]"
                />
                <ZoomIn size={17} className="shrink-0 text-[#888888]" />
                <span className="w-12 text-right text-xs text-[#777777]">
                  {zoom.toFixed(1)}x
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-lg bg-[#FFF8F4] px-3 py-2.5 text-xs text-[#A65A35]">
                <Crop size={15} />
                <span>
                  Drag to reposition and zoom to adjust. Final image ratio:{" "}
                  16:10.
                </span>
              </div>

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancelCrop}
                  disabled={savingCrop}
                  className="rounded-lg border border-[#E5E5E5] px-5 py-2.5 text-xs font-medium text-[#555555] hover:bg-[#F8F8F8] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSaveCrop}
                  disabled={savingCrop || !croppedAreaPixels}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#111111] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#333333] disabled:opacity-50"
                >
                  {savingCrop ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Crop size={14} />
                  )}
                  {savingCrop
                    ? "Cropping..."
                    : cropQueue.length > 1
                      ? "Crop & Next Image"
                      : "Save Crop"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
