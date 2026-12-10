"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ImagePlus, X, Upload } from "lucide-react";
import type { Category } from "../types/category";

interface CategoryFormProps {
  category?: Category | null;
  loading?: boolean;
  onSubmit: (data: FormData) => Promise<void>;
  onCancel: () => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function getImageUrl(image?: string) {
  if (!image) return null;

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
    if (!file) return;

    if (!file.type.startsWith("image/")) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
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
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
      <div className="space-y-6 px-5 py-6 sm:px-8 sm:py-7">
        {/* IMAGE */}
        <div>
          <label className="mb-2.5 block text-sm font-semibold text-[#333333]">
            Category image
          </label>

          <input
            ref={fileInputRef}
            id="category-image"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleImageChange}
            className="hidden"
          />

          {imagePreview ? (
            <div className="relative flex min-h-[180px] items-center justify-center overflow-hidden rounded-xl bg-[#F3F3F3] p-3 sm:min-h-[220px]">
              <img
                src={imagePreview}
                alt="Category preview"
                className="h-auto max-h-[320px] w-auto max-w-full object-contain"
              />

              <div className="absolute bottom-3 right-3 flex gap-2">
                <label
                  htmlFor="category-image"
                  className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-[#333333] shadow-sm transition hover:bg-[#F5F5F5]"
                >
                  <Upload size={16} />
                  Change
                </label>

                <button
                  type="button"
                  onClick={removeImage}
                  aria-label="Remove image"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-red-500 shadow-sm transition hover:bg-red-50"
                >
                  <X size={17} />
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="category-image"
              className="flex h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#D5D5D5] bg-[#FAFAFA] transition hover:border-[#999999] hover:bg-[#F6F6F6] sm:h-[210px]"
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
            htmlFor="category-name"
            className="mb-2 block text-sm font-semibold text-[#333333]"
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
            maxLength={60}
            className="h-12 w-full rounded-xl border border-[#DEDEDE] bg-white px-4 text-base text-[#171717] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#333333]"
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <label
            htmlFor="category-description"
            className="mb-2 block text-sm font-semibold text-[#333333]"
          >
            Description
          </label>

          <textarea
            id="category-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a short description..."
            rows={3}
            className="w-full resize-none rounded-xl border border-[#DEDEDE] bg-white px-4 py-3 text-base leading-6 text-[#171717] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#333333]"
          />
        </div>

        {/* SETTINGS */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="category-sort-order"
              className="mb-2 block text-sm font-semibold text-[#333333]"
            >
              Sort order
            </label>

            <input
              id="category-sort-order"
              type="number"
              min="0"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className="h-12 w-full rounded-xl border border-[#DEDEDE] bg-white px-4 text-base text-[#171717] outline-none transition focus:border-[#333333]"
            />
          </div>

          <div>
            <span className="mb-2 block text-sm font-semibold text-[#333333]">
              Status
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((value) => !value)}
              className="flex h-12 w-full items-center justify-between rounded-xl border border-[#DEDEDE] bg-white px-4"
            >
              <span className="text-sm font-medium text-[#444444]">
                {isActive ? "Active" : "Inactive"}
              </span>

              <span
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  isActive ? "bg-[#171717]" : "bg-[#D5D5D5]"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
                    isActive ? "left-6" : "left-1"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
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
          disabled={loading || !name.trim()}
          className="h-12 flex-[1.5] rounded-xl bg-[#171717] text-sm font-semibold text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40"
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
