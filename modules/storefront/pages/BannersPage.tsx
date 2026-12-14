"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import type { Area, Point } from "react-easy-crop";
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
} from "lucide-react";

import { getToken } from "@/lib/auth/token";

import type { Banner } from "../types/banner";
import BannerImageCropper from "../components/BannerImageCropper";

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
  rotation: number,
): Promise<File> {
  const image = await createImage(imageUrl);

  // Rotate the original image first.
  const radians = (rotation * Math.PI) / 180;
  const sin = Math.abs(Math.sin(radians));
  const cos = Math.abs(Math.cos(radians));

  const rotatedWidth = Math.ceil(
    image.naturalWidth * cos + image.naturalHeight * sin,
  );

  const rotatedHeight = Math.ceil(
    image.naturalWidth * sin + image.naturalHeight * cos,
  );

  const rotatedCanvas = document.createElement("canvas");

  rotatedCanvas.width = rotatedWidth;
  rotatedCanvas.height = rotatedHeight;

  const rotatedContext = rotatedCanvas.getContext("2d");

  if (!rotatedContext) {
    throw new Error("Could not process this image.");
  }

  rotatedContext.translate(rotatedWidth / 2, rotatedHeight / 2);
  rotatedContext.rotate(radians);

  rotatedContext.drawImage(
    image,
    -image.naturalWidth / 2,
    -image.naturalHeight / 2,
  );

  // Extract the selected crop.
  const outputWidth = Math.min(1920, Math.round(cropArea.width));
  const outputHeight = Math.round(outputWidth * (10 / 16));

  const canvas = document.createElement("canvas");

  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not create the cropped image.");
  }

  // White background for transparent image areas.
  context.fillStyle = "#FFFFFF";
  context.fillRect(0, 0, outputWidth, outputHeight);

  context.drawImage(
    rotatedCanvas,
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
        if (result) {
          resolve(result);
        } else {
          reject(new Error("Could not export the cropped image."));
        }
      },
      "image/jpeg",
      0.9,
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
  const previewUrlsRef = useRef<string[]>([]);

  const [banners, setBanners] = useState<Banner[]>([]);

  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const [cropQueue, setCropQueue] = useState<File[]>([]);
  const [cropSource, setCropSource] = useState<string | null>(null);

  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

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

  // Load banners.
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

  // Keep track of object URLs for cleanup.
  useEffect(() => {
    previewUrlsRef.current = previews;
  }, [previews]);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));

      if (cropSourceRef.current) {
        URL.revokeObjectURL(cropSourceRef.current);
      }
    };
  }, []);

  // Reset crop editor.
  const resetCropEditor = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setCroppedAreaPixels(null);
  };

  // Select images.
  const handleSelectFiles = (event: ChangeEvent<HTMLInputElement>) => {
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

    setMessage("");
    setCropQueue(acceptedFiles);

    const sourceUrl = URL.createObjectURL(acceptedFiles[0]);

    cropSourceRef.current = sourceUrl;
    setCropSource(sourceUrl);

    resetCropEditor();
  };

  // Crop completion callback.
  const handleCropComplete = useCallback((_: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  // Save current crop and move to the next image.
  const handleSaveCrop = async () => {
    if (!cropSource || !croppedAreaPixels || !cropQueue.length) {
      setError("Please adjust the crop before continuing.");
      return;
    }

    try {
      setSavingCrop(true);
      setError("");
      setMessage("");

      const croppedFile = await getCroppedImage(
        cropSource,
        croppedAreaPixels,
        cropQueue[0].name,
        rotation,
      );

      const previewUrl = URL.createObjectURL(croppedFile);

      setPendingFiles((current) => [...current, croppedFile]);
      setPreviews((current) => [...current, previewUrl]);

      URL.revokeObjectURL(cropSource);

      cropSourceRef.current = null;

      const remainingFiles = cropQueue.slice(1);

      setCropQueue(remainingFiles);

      if (remainingFiles.length > 0) {
        const nextUrl = URL.createObjectURL(remainingFiles[0]);

        cropSourceRef.current = nextUrl;
        setCropSource(nextUrl);

        resetCropEditor();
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

  // Cancel cropping.
  const handleCancelCrop = () => {
    if (cropSource) {
      URL.revokeObjectURL(cropSource);
    }

    cropSourceRef.current = null;

    setCropSource(null);
    setCropQueue([]);

    resetCropEditor();
  };

  // Remove a cropped pending image.
  const removePendingFile = (index: number) => {
    const preview = previews[index];

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setPendingFiles((current) => current.filter((_, i) => i !== index));

    setPreviews((current) => current.filter((_, i) => i !== index));
  };

  // Upload cropped images.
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

      while (true) {
        const file = pendingFiles[0];
        const preview = previews[0];

        if (!file) break;

        const formData = new FormData();

        formData.append("image", file);

        await uploadBanner(tenantSlug, formData, token);

        if (preview) {
          URL.revokeObjectURL(preview);
        }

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

  // Toggle visibility.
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

  // Delete banner.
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

  // Reorder banners.
  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;

    if (
      targetIndex < 0 ||
      targetIndex >= banners.length ||
      !token ||
      savingOrder
    ) {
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
    <div className="mx-auto w-full max-w-[1050px] space-y-4 px-3 pb-24 sm:space-y-6 sm:px-0 sm:pb-0">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111111]">
          Banners
        </h1>

        <p className="mt-1 text-sm leading-relaxed text-[#888888]">
          Manage the images displayed in your restaurant&apos;s homepage slider.
        </p>
      </div>

      {/* Upload section */}
      <section className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        <div className="border-b border-[#EEEEEE] px-4 py-4 sm:px-5">
          <h2 className="text-sm font-semibold text-[#171717]">
            Upload Banners
          </h2>

          <p className="mt-1 text-xs text-[#888888]">
            Select, edit and upload your homepage images.
          </p>
        </div>

        <div className="p-3 sm:p-5">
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
            className="flex min-h-[150px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#DADADA] bg-[#FAFAFA] px-4 py-8 text-center text-[#888888] transition hover:border-[#E76F3C] hover:bg-[#FFF9F6] hover:text-[#E76F3C] disabled:opacity-50"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm">
              <ImagePlus size={24} />
            </div>

            <div>
              <span className="block text-sm font-medium">
                Select banner images
              </span>

              <span className="mt-1 block text-xs text-[#999999]">
                PNG, JPG or WebP · Maximum 5 MB each
              </span>
            </div>
          </button>

          {/* Pending image previews */}
          {previews.length > 0 && (
            <>
              <div className="mt-5 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#333333]">
                  Ready to upload
                </h3>

                <span className="text-xs text-[#888888]">
                  {pendingFiles.length} image(s)
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {previews.map((preview, index) => (
                  <div
                    key={preview}
                    className="overflow-hidden rounded-xl border border-dashed border-[#E76F3C]"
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
                        aria-label="Remove image"
                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#555555] shadow-sm hover:text-red-500 disabled:opacity-50"
                      >
                        <X size={15} />
                      </button>

                      <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-1 text-[10px] text-white">
                        Cropped
                      </span>
                    </div>

                    <p className="truncate px-2 py-2 text-xs text-[#E76F3C]">
                      {pendingFiles[index]?.name}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-3 border-t border-[#EEEEEE] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs text-[#888888]">
                  {pendingFiles.length} image(s) ready
                </span>

                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading || !!cropSource}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#333333] disabled:opacity-50 sm:w-auto"
                >
                  {uploading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Upload size={16} />
                  )}

                  {uploading ? "Uploading..." : "Upload Banners"}
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Existing banners */}
      <section className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-[#EEEEEE] px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-[#171717]">
              Homepage Banners
            </h2>

            <p className="mt-1 text-xs text-[#888888]">
              Manage visibility and display order.
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-[#F5F5F5] px-3 py-1.5 text-xs font-medium text-[#555555]">
            {banners.length} banners
          </span>
        </div>

        <div className="p-3 sm:p-5">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-[#888888]">
              <Loader2 size={18} className="mr-2 animate-spin" />
              Loading banners...
            </div>
          ) : banners.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7F7F7]">
                <ImagePlus size={26} className="text-[#BBBBBB]" />
              </div>

              <p className="mt-4 text-sm font-medium text-[#555555]">
                No banners uploaded yet
              </p>

              <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-[#999999]">
                Upload images to showcase your restaurant on the homepage.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {banners.map((banner, index) => (
                <div
                  key={banner._id}
                  className="overflow-hidden rounded-xl border border-[#EEEEEE] bg-white"
                >
                  {/* Image */}
                  <div className="relative aspect-[16/10] bg-[#F5F5F5]">
                    <Image
                      src={banner.image}
                      alt={`Homepage banner ${index + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />

                    <span
                      className={`absolute left-3 top-3 rounded-full px-2.5 py-1.5 text-[10px] font-semibold ${
                        banner.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-black/60 text-white"
                      }`}
                    >
                      {banner.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  {/* Banner controls */}
                  <div className="flex items-center justify-between gap-2 px-3 py-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#333333]">
                        Banner {index + 1}
                      </p>

                      <p className="mt-1 text-[10px] text-[#999999]">
                        Position {index + 1}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        title="Move left"
                        aria-label="Move banner left"
                        disabled={index === 0 || savingOrder}
                        onClick={() => handleMove(index, -1)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] hover:bg-[#F5F5F5] disabled:opacity-30"
                      >
                        <ArrowLeft size={16} />
                      </button>

                      <button
                        type="button"
                        title="Move right"
                        aria-label="Move banner right"
                        disabled={index === banners.length - 1 || savingOrder}
                        onClick={() => handleMove(index, 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] hover:bg-[#F5F5F5] disabled:opacity-30"
                      >
                        <ArrowRight size={16} />
                      </button>

                      <button
                        type="button"
                        title={banner.isActive ? "Deactivate" : "Activate"}
                        aria-label={
                          banner.isActive
                            ? "Deactivate banner"
                            : "Activate banner"
                        }
                        disabled={updatingBanner === banner._id}
                        onClick={() => handleToggleStatus(banner)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] hover:bg-[#F5F5F5] disabled:opacity-50"
                      >
                        {updatingBanner === banner._id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : banner.isActive ? (
                          <Eye size={16} />
                        ) : (
                          <EyeOff size={16} />
                        )}
                      </button>

                      <button
                        type="button"
                        title="Delete banner"
                        aria-label="Delete banner"
                        disabled={deletingBanner === banner._id}
                        onClick={() => handleDelete(banner._id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#AAAAAA] hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                      >
                        {deletingBanner === banner._id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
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

      {/* Messages */}
      {(message || error) && (
        <div
          className={`rounded-xl px-4 py-3 text-sm ${
            error
              ? "border border-red-100 bg-red-50 text-red-600"
              : "border border-green-100 bg-green-50 text-green-700"
          }`}
        >
          {error || message}
        </div>
      )}

      {/* Image editor */}
      {cropSource && cropQueue.length > 0 && (
        <BannerImageCropper
          image={cropSource}
          imageNumber={pendingFiles.length + 1}
          remaining={cropQueue.length}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          saving={savingCrop}
          croppedAreaPixels={croppedAreaPixels}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onRotationChange={setRotation}
          onCropComplete={handleCropComplete}
          onCancel={handleCancelCrop}
          onSave={handleSaveCrop}
        />
      )}
    </div>
  );
}
