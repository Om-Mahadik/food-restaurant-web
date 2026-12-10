"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ImagePlus, X, Upload } from "lucide-react";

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

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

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

  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [item, categories]);

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    let preview = "";

    if (imageFile) {
      preview = URL.createObjectURL(imageFile);
    } else if (!removeImage && image) {
      preview = getImageUrl(image);
    }

    setImagePreview(preview || null);

    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [imageFile, image, removeImage]);

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setFormError("Please select a JPG, PNG, WebP or GIF image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setFormError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setFormError("");
    setImageFile(file);
    setRemoveImage(false);
  }

  function removeSelectedImage() {
    setImageFile(null);
    setImage("");
    setRemoveImage(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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

    if (!categoryId) {
      setFormError("Please select a category.");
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

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
      <div className="space-y-6 px-5 py-6 sm:px-8 sm:py-7">
        {/* IMAGE */}
        <div>
          <label className="mb-2.5 block text-sm font-semibold text-[#333333]">
            Menu item image
          </label>

          <input
            ref={fileInputRef}
            id="menu-item-image"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleImageChange}
            disabled={loading}
            className="hidden"
          />

          {imagePreview ? (
            <div className="relative flex min-h-[180px] items-center justify-center overflow-hidden rounded-xl bg-[#F3F3F3] p-3 sm:min-h-[220px]">
              <img
                src={imagePreview}
                alt="Menu item preview"
                className="h-auto max-h-[320px] w-auto max-w-full object-contain"
              />

              <div className="absolute bottom-3 right-3 flex gap-2">
                <label
                  htmlFor="menu-item-image"
                  className={`flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-[#333333] shadow-sm transition hover:bg-[#F5F5F5] ${
                    loading
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }`}
                >
                  <Upload size={16} />
                  Change
                </label>

                <button
                  type="button"
                  onClick={removeSelectedImage}
                  disabled={loading}
                  aria-label="Remove image"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-red-500 shadow-sm transition hover:bg-red-50 disabled:opacity-50"
                >
                  <X size={17} />
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="menu-item-image"
              className={`flex h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D5D5D5] bg-[#FAFAFA] transition hover:border-[#999999] hover:bg-[#F6F6F6] sm:h-[210px] ${
                loading ? "pointer-events-none opacity-50" : "cursor-pointer"
              }`}
            >
              <ImagePlus
                size={30}
                strokeWidth={1.5}
                className="text-[#777777]"
              />

              <span className="mt-3 text-sm font-semibold text-[#333333]">
                Upload image
              </span>

              <span className="mt-1 text-xs text-[#999999]">
                JPG, PNG, WEBP or GIF · Max 5MB
              </span>
            </label>
          )}
        </div>

        {/* NAME */}
        <div>
          <label
            htmlFor="menu-item-name"
            className="mb-2 block text-sm font-semibold text-[#333333]"
          >
            Item name
          </label>

          <input
            id="menu-item-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Paneer Tikka"
            disabled={loading}
            required
            maxLength={100}
            className="h-12 w-full rounded-xl border border-[#DEDEDE] bg-white px-4 text-base text-[#171717] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#333333] disabled:bg-[#F7F7F7]"
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <label
            htmlFor="menu-item-description"
            className="mb-2 block text-sm font-semibold text-[#333333]"
          >
            Description
          </label>

          <textarea
            id="menu-item-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a short description of the dish..."
            rows={3}
            disabled={loading}
            className="w-full resize-none rounded-xl border border-[#DEDEDE] bg-white px-4 py-3 text-base leading-6 text-[#171717] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#333333] disabled:bg-[#F7F7F7]"
          />
        </div>

        {/* PRICE AND CATEGORY */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="menu-item-price"
              className="mb-2 block text-sm font-semibold text-[#333333]"
            >
              Price
            </label>

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base text-[#777777]">
                ₹
              </span>

              <input
                id="menu-item-price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="0"
                disabled={loading}
                required
                className="h-12 w-full rounded-xl border border-[#DEDEDE] bg-white pl-9 pr-4 text-base text-[#171717] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#333333] disabled:bg-[#F7F7F7]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="menu-item-category"
              className="mb-2 block text-sm font-semibold text-[#333333]"
            >
              Category
            </label>

            <select
              id="menu-item-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              disabled={loading}
              className="h-12 w-full rounded-xl border border-[#DEDEDE] bg-white px-4 text-base text-[#171717] outline-none transition focus:border-[#333333] disabled:bg-[#F7F7F7]"
            >
              <option value="">Select category</option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* FOOD TYPE */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#333333]">
            Food type
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => setIsVeg(true)}
              className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                isVeg
                  ? "border-[#479A59] bg-[#EFF8F0] text-[#448651]"
                  : "border-[#DEDEDE] bg-white text-[#777777] hover:bg-[#F7F7F7]"
              }`}
            >
              <span className="flex h-[17px] w-[17px] items-center justify-center rounded-[3px] border border-[#479A59]">
                <span className="h-[7px] w-[7px] rounded-full bg-[#479A59]" />
              </span>
              Vegetarian
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => setIsVeg(false)}
              className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                !isVeg
                  ? "border-[#D45B5B] bg-[#FFF3F3] text-[#B94A4A]"
                  : "border-[#DEDEDE] bg-white text-[#777777] hover:bg-[#F7F7F7]"
              }`}
            >
              <span className="flex h-[17px] w-[17px] items-center justify-center rounded-[3px] border border-[#D45B5B]">
                <span className="h-[7px] w-[7px] rounded-full bg-[#D45B5B]" />
              </span>
              Non-vegetarian
            </button>
          </div>
        </div>

        {/* SETTINGS */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="menu-item-sort-order"
              className="mb-2 block text-sm font-semibold text-[#333333]"
            >
              Sort order
            </label>

            <input
              id="menu-item-sort-order"
              type="number"
              min="0"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              disabled={loading}
              className="h-12 w-full rounded-xl border border-[#DEDEDE] bg-white px-4 text-base text-[#171717] outline-none transition focus:border-[#333333] disabled:bg-[#F7F7F7]"
            />
          </div>

          <div>
            <span className="mb-2 block text-sm font-semibold text-[#333333]">
              Availability
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={isAvailable}
              disabled={loading}
              onClick={() => setIsAvailable((current) => !current)}
              className="flex h-12 w-full items-center justify-between rounded-xl border border-[#DEDEDE] bg-white px-4 disabled:opacity-50"
            >
              <span className="text-sm font-medium text-[#444444]">
                {isAvailable ? "Available" : "Unavailable"}
              </span>

              <span
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  isAvailable ? "bg-[#171717]" : "bg-[#D5D5D5]"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
                    isAvailable ? "left-6" : "left-1"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* ERROR */}
        {formError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
            <p className="text-sm leading-6 text-red-700">{formError}</p>
          </div>
        )}
      </div>

      {/* ACTIONS */}
      <div className="sticky bottom-0 flex shrink-0 gap-3 border-t border-[#EEEEEE] bg-white px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="h-12 flex-1 rounded-xl border border-[#DEDEDE] bg-white text-sm font-semibold text-[#555555] transition hover:bg-[#F7F7F7] disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading || !name.trim() || !categoryId}
          className="h-12 flex-[1.5] rounded-xl bg-[#171717] text-sm font-semibold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? "Saving..." : isEditing ? "Save changes" : "Add menu item"}
        </button>
      </div>
    </form>
  );
}
