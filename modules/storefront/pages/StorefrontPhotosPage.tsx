"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Upload, Trash2, Store, Loader2, X } from "lucide-react";
import { useParams } from "next/navigation";

import { useAuth } from "@/context/AuthContext";
import { getToken } from "@/lib/auth/token";
import {
  getRestaurantProfile,
  getTenantDetails,
  uploadRestaurantPhotos,
  deleteRestaurantPhoto,
  uploadRestaurantLogo,
} from "../services/restaurantProfile.service";

export default function StorefrontPhotosPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { session } = useAuth();

  const logoInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [logo, setLogo] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [pendingPhotos, setPendingPhotos] = useState<File[]>([]);
  const [pendingPreviews, setPendingPreviews] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingPhoto, setDeletingPhoto] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = getToken();

  useEffect(() => {
    if (!tenantSlug || !token) {
      setLoading(false);
      return;
    }

    async function loadData() {
      try {
        const [profileResponse, tenantResponse] = await Promise.all([
          getRestaurantProfile(tenantSlug, token!),
          getTenantDetails(tenantSlug, token!),
        ]);

        setPhotos(profileResponse.data.photos ?? []);
        setLogo(tenantResponse.data.branding?.logo ?? "");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load storefront data.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [tenantSlug, token]);

  useEffect(() => {
    return () => {
      pendingPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [pendingPreviews]);

  const handleLogoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Please select a PNG, JPG or WebP logo.");
      event.target.value = "";
      return;
    }

    if (!token) {
      setError("Please log in again.");
      return;
    }

    const formData = new FormData();
    formData.append("logo", file);

    try {
      setUploadingLogo(true);
      setError("");
      setMessage("");

      const response = await uploadRestaurantLogo(tenantSlug, formData, token);

      setLogo(response.data.branding?.logo ?? "");
      setMessage("Logo uploaded successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Logo upload failed.");
    } finally {
      setUploadingLogo(false);
      event.target.value = "";
    }
  };

  const handleSelectPhotos = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    if (!selected.length) return;

    const valid = selected.filter((file) =>
      ["image/png", "image/jpeg", "image/webp"].includes(file.type),
    );

    if (valid.length !== selected.length) {
      setError("Only PNG, JPG and WebP photos are supported.");
    } else {
      setError("");
    }

    const remainingSlots = 10 - photos.length - pendingPhotos.length;
    const accepted = valid.slice(0, Math.max(0, remainingSlots));

    if (accepted.length < valid.length) {
      setError("You can upload a maximum of 10 gallery photos.");
    }

    setPendingPhotos((current) => [...current, ...accepted]);
    setPendingPreviews((current) => [
      ...current,
      ...accepted.map((file) => URL.createObjectURL(file)),
    ]);

    event.target.value = "";
  };

  const removePendingPhoto = (index: number) => {
    URL.revokeObjectURL(pendingPreviews[index]);

    setPendingPhotos((current) => current.filter((_, i) => i !== index));
    setPendingPreviews((current) => current.filter((_, i) => i !== index));
  };

  const handleDeletePhoto = async (photoUrl: string) => {
    if (!token) {
      setError("Please log in again.");
      return;
    }

    try {
      setDeletingPhoto(photoUrl);
      setError("");
      setMessage("");

      const response = await deleteRestaurantPhoto(tenantSlug, photoUrl, token);

      setPhotos(response.data.photos ?? []);
      setMessage("Photo deleted successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photo deletion failed.");
    } finally {
      setDeletingPhoto(null);
    }
  };

  const handleSaveChanges = async () => {
    if (!pendingPhotos.length) {
      setMessage("There are no new photos to upload.");
      return;
    }

    if (!token) {
      setError("Please log in again.");
      return;
    }

    const formData = new FormData();

    pendingPhotos.forEach((file) => {
      formData.append("photos", file);
    });

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await uploadRestaurantPhotos(
        tenantSlug,
        formData,
        token,
      );

      setPhotos(response.data.photos ?? []);
      pendingPreviews.forEach((url) => URL.revokeObjectURL(url));
      setPendingPhotos([]);
      setPendingPreviews([]);
      setMessage("Gallery changes saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save photos.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1050px] space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111111]">
          Photos & Branding
        </h1>
        <p className="mt-1 text-sm text-[#888888]">
          Manage your restaurant logo and customer-facing photo gallery.
        </p>
      </div>

      {/* RESTAURANT LOGO */}
      <section className="rounded-xl border border-[#EAEAEA] bg-white">
        <div className="border-b border-[#EEEEEE] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#171717]">
            Restaurant Logo
          </h2>
          <p className="mt-1 text-xs text-[#888888]">
            Your logo represents your restaurant on the QR menu.
          </p>
        </div>

        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
          <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#FAFAFA]">
            {logo ? (
              <Image
                src={logo}
                alt="Restaurant logo"
                fill
                unoptimized
                className="object-contain p-2"
              />
            ) : (
              <Store size={32} className="text-[#BBBBBB]" />
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-[#333333]">
              {session?.tenant.name ?? "Restaurant"}
            </p>
            <p className="text-xs text-[#999999]">
              PNG, JPG or WebP. Recommended square image.
            </p>

            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleLogoUpload}
            />

            <button
              type="button"
              disabled={uploadingLogo}
              onClick={() => logoInputRef.current?.click()}
              className="flex items-center gap-2 rounded-lg bg-[#111111] px-4 py-2 text-xs font-medium text-white hover:bg-[#333333] disabled:opacity-50"
            >
              {uploadingLogo ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Upload size={14} />
              )}
              {uploadingLogo ? "Uploading..." : "Upload Logo"}
            </button>
          </div>
        </div>
      </section>

      {/* RESTAURANT GALLERY */}
      <section className="rounded-xl border border-[#EAEAEA] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#EEEEEE] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-[#171717]">
              Restaurant Gallery
            </h2>
            <p className="mt-1 text-xs text-[#888888]">
              Photos displayed on your customer-facing QR menu.
            </p>
          </div>

          <input
            ref={galleryInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
            onChange={handleSelectPhotos}
          />

          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            disabled={photos.length + pendingPhotos.length >= 10}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#111111] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#333333] disabled:opacity-50"
          >
            <ImagePlus size={15} />
            Add Photos
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <div className="col-span-full flex items-center justify-center py-12 text-sm text-[#888888]">
              <Loader2 size={18} className="mr-2 animate-spin" />
              Loading gallery...
            </div>
          ) : (
            <>
              {photos.map((photoUrl) => (
                <div
                  key={photoUrl}
                  className="group overflow-hidden rounded-lg border border-[#EEEEEE]"
                >
                  <div className="relative aspect-[4/3] bg-[#F5F5F5]">
                    <Image
                      src={photoUrl}
                      alt="Restaurant gallery photo"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>

                  <div className="flex items-center justify-between px-3 py-3">
                    <span className="truncate text-xs font-medium text-[#444444]">
                      Restaurant Photo
                    </span>
                    <button
                      type="button"
                      title="Delete photo"
                      disabled={deletingPhoto === photoUrl}
                      onClick={() => handleDeletePhoto(photoUrl)}
                      className="rounded-md p-2 text-[#AAAAAA] transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                    >
                      {deletingPhoto === photoUrl ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                    </button>
                  </div>
                </div>
              ))}

              {pendingPreviews.map((preview, index) => (
                <div
                  key={preview}
                  className="overflow-hidden rounded-lg border border-dashed border-[#E76F3C]"
                >
                  <div className="relative aspect-[4/3] bg-[#F5F5F5]">
                    <Image
                      src={preview}
                      alt="New gallery photo preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePendingPhoto(index)}
                      className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-[#555555] shadow"
                      title="Remove selected photo"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <p className="px-3 py-3 text-xs font-medium text-[#E76F3C]">
                    Pending upload
                  </p>
                </div>
              ))}

              {photos.length === 0 && pendingPhotos.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-10 text-center">
                  <ImagePlus size={30} className="text-[#CCCCCC]" />
                  <p className="mt-3 text-sm font-medium text-[#555555]">
                    No gallery photos yet
                  </p>
                  <p className="mt-1 text-xs text-[#999999]">
                    Add photos to showcase your restaurant.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                disabled={photos.length + pendingPhotos.length >= 10}
                className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#DADADA] text-[#999999] transition hover:border-[#E76F3C] hover:text-[#E76F3C] disabled:opacity-50"
              >
                <ImagePlus size={23} />
                <span className="text-xs font-medium">Add more photos</span>
              </button>
            </>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-[#EEEEEE] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-[#888888]">
            {photos.length + pendingPhotos.length} / 10 photos
            {pendingPhotos.length > 0 &&
              ` · ${pendingPhotos.length} waiting to upload`}
          </div>

          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={saving || loading || pendingPhotos.length === 0}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#111111] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving && <Loader2 size={14} className="animate-spin" />}
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </section>

      {(message || error) && (
        <p className={`text-sm ${error ? "text-red-600" : "text-green-700"}`}>
          {error || message}
        </p>
      )}
    </div>
  );
}
