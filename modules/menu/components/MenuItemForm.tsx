"use client";

import { useEffect, useState } from "react";
import { ImagePlus, X, Upload, Trash2 } from "lucide-react";

import type { Category } from "../types/category";
import type { MenuItem } from "../types/menuItem";

interface MenuItemFormProps {
  item?: MenuItem | null;
  categories: Category[];
  loading?: boolean;
  onSubmit: (data: FormData) => void | Promise<void>;
  onCancel: () => void;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
)
  .replace(/\/+$/, "")
  .replace(/\/api\/v1$/, "");

function getImageUrl(image?: string) {
  if (!image) return "";
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  return `${API_URL}/${image.replace(/^\/+/, "")}`;
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export default function MenuItemForm({
  item,
  categories,
  loading = false,
  onSubmit,
  onCancel,
}: MenuItemFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [image, setImage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [isVeg, setIsVeg] = useState(true);
  const [isAvailable, setIsAvailable] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [formError, setFormError] = useState("");

  const isEditing = Boolean(item);

  useEffect(() => {
    if (item) {
      setName(item.name ?? "");
      setDescription(item.description ?? "");
      setPrice(String(item.price ?? ""));
      setCategoryId(item.categoryId ?? "");
      setImage(item.image ?? "");
      setIsVeg(item.isVeg ?? true);
      setIsAvailable(item.isAvailable ?? true);
      setSortOrder(String(item.sortOrder ?? 0));
    } else {
      setName("");
      setDescription("");
      setPrice("");
      setCategoryId(categories[0]?._id ?? "");
      setImage("");
      setIsVeg(true);
      setIsAvailable(true);
      setSortOrder("0");
    }

    setImageFile(null);
    setRemoveImage(false);
    setFormError("");
  }, [item, categories]);

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setFormError("Please select a JPG, PNG, WebP or GIF image.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setFormError("Image size must be less than 5 MB.");
      return;
    }

    setFormError("");
    setImageFile(file);
    setRemoveImage(false);
  }

  function clearImage() {
    setImageFile(null);
    setImage("");
    setRemoveImage(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const numericPrice = Number(price);
    const numericSortOrder = Number(sortOrder);

    if (!trimmedName) {
      setFormError("Item name is required.");
      return;
    }

    if (!price || Number.isNaN(numericPrice) || numericPrice < 0) {
      setFormError("Please enter a valid price.");
      return;
    }

    if (Number.isNaN(numericSortOrder) || numericSortOrder < 0) {
      setFormError("Please enter a valid sort order.");
      return;
    }

    const payload = new FormData();

    payload.append("name", trimmedName);
    payload.append("description", description.trim());
    payload.append("price", String(numericPrice));
    payload.append("categoryId", categoryId);
    payload.append("isVeg", String(isVeg));
    payload.append("isAvailable", String(isAvailable));
    payload.append("sortOrder", String(numericSortOrder));

    if (imageFile) {
      payload.append("image", imageFile);
    }

    if (removeImage) {
      payload.append("removeImage", "true");
    }

    setFormError("");
    await onSubmit(payload);
  }

  const previewUrl = imageFile
    ? URL.createObjectURL(imageFile)
    : !removeImage
      ? getImageUrl(image)
      : "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 backdrop-blur-[2px]">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#E6E6E6] bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#EEEEEE] px-6 py-5">
          <div>
            <h2 className="text-base font-semibold text-[#171717]">
              {isEditing ? "Edit menu item" : "Add menu item"}
            </h2>
            <p className="mt-1 text-xs text-[#999999]">
              {isEditing
                ? "Update the details of this menu item."
                : "Add a new dish to your restaurant menu."}
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#999999] transition hover:bg-[#F5F5F5] hover:text-[#333333] disabled:opacity-50"
            title="Close"
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto px-6 py-5"
        >
          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                Item name
              </label>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Paneer Tikka"
                disabled={loading}
                className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white px-3 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                Description
              </label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Short description of the dish..."
                rows={3}
                disabled={loading}
                className="w-full resize-none rounded-lg border border-[#E2E2E2] bg-white px-3 py-2.5 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Price
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#777777]">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    placeholder="0"
                    disabled={loading}
                    className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white pl-7 pr-3 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  disabled={loading}
                  className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white px-3 text-sm text-[#222222] outline-none transition focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="mb-2 block text-xs font-medium text-[#444444]">
                Menu item image
              </label>

              {previewUrl ? (
                <div className="flex items-center gap-4 rounded-lg border border-[#E5E5E5] p-3">
                  <img
                    src={previewUrl}
                    alt="Menu item preview"
                    className="h-20 w-20 rounded-lg object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[#333333]">
                      {imageFile?.name ?? "Current image"}
                    </p>
                    <p className="mt-1 text-[10px] text-[#999999]">
                      {imageFile ? "New image selected" : "Current image"}
                    </p>

                    <label className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#444444] hover:text-black">
                      <Upload size={13} />
                      Replace image
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleImageChange}
                        disabled={loading}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={clearImage}
                    disabled={loading}
                    title="Remove image"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#999999] hover:bg-[#FFF1F1] hover:text-[#C64B4B]"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#D8D8D8] bg-[#FCFCFC] px-4 py-7 transition hover:border-[#999999] hover:bg-[#F8F8F8]">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#F0F0F0] text-[#777777]">
                    <ImagePlus size={17} />
                  </div>
                  <span className="text-xs font-medium text-[#444444]">
                    Click to upload an image
                  </span>
                  <span className="mt-1 text-[10px] text-[#AAAAAA]">
                    JPG, PNG, WebP or GIF · Max 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageChange}
                    disabled={loading}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                Food type
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setIsVeg(true)}
                  className={[
                    "rounded-lg border px-3 py-2.5 text-xs font-medium transition",
                    isVeg
                      ? "border-[#3E9950] bg-[#EDF8EF] text-[#3E8749]"
                      : "border-[#E2E2E2] bg-white text-[#777777] hover:bg-[#F7F7F7]",
                  ].join(" ")}
                >
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#3E9950]" />
                  Vegetarian
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setIsVeg(false)}
                  className={[
                    "rounded-lg border px-3 py-2.5 text-xs font-medium transition",
                    !isVeg
                      ? "border-[#C64B4B] bg-[#FFF3F3] text-[#B33A3A]"
                      : "border-[#E2E2E2] bg-white text-[#777777] hover:bg-[#F7F7F7]",
                  ].join(" ")}
                >
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#C64B4B]" />
                  Non-vegetarian
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Availability
                </label>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setIsAvailable((current) => !current)}
                  className={[
                    "flex h-10 w-full items-center justify-between rounded-lg border px-3 text-xs font-medium transition",
                    isAvailable
                      ? "border-[#CDE6D1] bg-[#EDF8EF] text-[#3D8749]"
                      : "border-[#E2E2E2] bg-[#F7F7F7] text-[#888888]",
                  ].join(" ")}
                >
                  <span>{isAvailable ? "Available" : "Unavailable"}</span>
                  <span
                    className={[
                      "h-2 w-2 rounded-full",
                      isAvailable ? "bg-[#55A963]" : "bg-[#AAAAAA]",
                    ].join(" ")}
                  />
                </button>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Sort order
                </label>
                <input
                  type="number"
                  min="0"
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                  disabled={loading}
                  className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white px-3 text-sm text-[#222222] outline-none transition focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
                />
              </div>
            </div>

            {formError && (
              <div className="rounded-lg border border-[#F0D2D2] bg-[#FFF7F7] px-3.5 py-3">
                <p className="text-xs text-[#B64A4A]">{formError}</p>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-[#EEEEEE] pt-5">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="rounded-lg border border-[#E1E1E1] px-4 py-2.5 text-xs font-medium text-[#555555] transition hover:bg-[#F7F7F7] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-[#111111] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Saving..." : isEditing ? "Save Changes" : "Add Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
