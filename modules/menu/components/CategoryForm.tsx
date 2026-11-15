"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import type { Category } from "../types/category";

interface CategoryFormProps {
  category?: Category | null;
  loading?: boolean;
  onSubmit: (data: FormData) => Promise<void>;
  onCancel: () => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function getImageUrl(image?: string) {
  if (!image) {
    return null;
  }

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_URL}${image}`;
}

export default function CategoryForm({
  category,
  loading = false,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (category) {
      setName(category.name);
      setDescription(category.description ?? "");
      setIsActive(category.isActive);
      setSortOrder(String(category.sortOrder ?? 0));

      setImageFile(null);
      setImagePreview(getImageUrl(category.image));
    } else {
      setName("");
      setDescription("");
      setIsActive(true);
      setSortOrder("0");

      setImageFile(null);
      setImagePreview(null);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [category]);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    const previewUrl = URL.createObjectURL(file);

    setImageFile(file);
    setImagePreview(previewUrl);
  }

  function removeImage() {
    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData();

    formData.append("name", name.trim());
    formData.append("description", description.trim());
    formData.append("isActive", String(isActive));
    formData.append("sortOrder", String(Number(sortOrder) || 0));

    if (imageFile) {
      formData.append("image", imageFile);
    }

    await onSubmit(formData);
  }

  const isEditing = Boolean(category);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Category Image */}{" "}
      <div>
        {" "}
        <label className="mb-1.5 block text-xs font-medium text-[#333333]">
          Category image{" "}
        </label>
        <div className="flex items-center gap-4">
          {/* Preview */}
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#DEDEDE] bg-[#F7F7F7]">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Category preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-[#AAAAAA]">
                No image
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <label
                htmlFor="category-image"
                className="cursor-pointer rounded-lg border border-[#DEDEDE] bg-white px-3 py-2 text-xs font-medium text-[#444444] transition hover:bg-[#F7F7F7]"
              >
                {imagePreview ? "Change image" : "Upload image"}
              </label>

              <input
                ref={fileInputRef}
                id="category-image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageChange}
                className="hidden"
              />

              {imagePreview && (
                <button
                  type="button"
                  onClick={removeImage}
                  className="rounded-lg px-2 py-2 text-xs font-medium text-[#D94A4A] transition hover:bg-[#FFF3F3]"
                >
                  Remove
                </button>
              )}
            </div>

            <p className="text-[11px] text-[#999999]">
              JPG, PNG, WEBP or GIF · Max 5MB
            </p>
          </div>
        </div>
      </div>
      {/* Name */}
      <div>
        <label
          htmlFor="category-name"
          className="mb-1.5 block text-xs font-medium text-[#333333]"
        >
          Category name
        </label>

        <input
          id="category-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Starters"
          required
          className="h-10 w-full rounded-lg border border-[#DEDEDE] bg-white px-3 text-sm text-[#171717] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#222222]"
        />
      </div>
      {/* Description */}
      <div>
        <label
          htmlFor="category-description"
          className="mb-1.5 block text-xs font-medium text-[#333333]"
        >
          Description
        </label>

        <textarea
          id="category-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Optional description"
          rows={3}
          className="w-full resize-none rounded-lg border border-[#DEDEDE] bg-white px-3 py-2.5 text-sm text-[#171717] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#222222]"
        />
      </div>
      {/* Sort + Active */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="category-sort-order"
            className="mb-1.5 block text-xs font-medium text-[#333333]"
          >
            Sort order
          </label>

          <input
            id="category-sort-order"
            type="number"
            min="0"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
            className="h-10 w-full rounded-lg border border-[#DEDEDE] bg-white px-3 text-sm text-[#171717] outline-none transition focus:border-[#222222]"
          />
        </div>

        <div className="flex items-end">
          <label className="flex h-10 w-full cursor-pointer items-center justify-between rounded-lg border border-[#DEDEDE] px-3">
            <span className="text-xs font-medium text-[#333333]">Active</span>

            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((value) => !value)}
              className={[
                "relative h-5 w-9 rounded-full transition",
                isActive ? "bg-[#111111]" : "bg-[#D5D5D5]",
              ].join(" ")}
            >
              <span
                className={[
                  "absolute top-0.5 h-4 w-4 rounded-full bg-white transition",
                  isActive ? "left-[18px]" : "left-0.5",
                ].join(" ")}
              />
            </button>
          </label>
        </div>
      </div>
      {/* Actions */}
      <div className="flex justify-end gap-2 border-t border-[#EEEEEE] pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="rounded-lg border border-[#DEDEDE] bg-white px-4 py-2 text-xs font-medium text-[#555555] transition hover:bg-[#F7F7F7] disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading || !name.trim()}
          className="rounded-lg bg-[#111111] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? "Saving..."
            : isEditing
              ? "Save changes"
              : "Create category"}
        </button>
      </div>
    </form>
  );
}
