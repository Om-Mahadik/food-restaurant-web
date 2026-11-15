"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import type { Category } from "../types/category";
import type {
  CreateMenuItemPayload,
  MenuItem,
  UpdateMenuItemPayload,
} from "../types/menuItem";

interface MenuItemFormProps {
  item?: MenuItem | null;
  categories: Category[];
  loading?: boolean;
  onSubmit: (
    data: CreateMenuItemPayload | UpdateMenuItemPayload,
  ) => void | Promise<void>;
  onCancel: () => void;
}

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

    setFormError("");
  }, [item, categories]);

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

    setFormError("");

    const payload = {
      name: trimmedName,
      description: description.trim() || undefined,
      price: numericPrice,
      categoryId: categoryId || undefined,
      image: image.trim() || undefined,
      isVeg,
      isAvailable,
      sortOrder: numericSortOrder,
    };

    await onSubmit(payload);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 backdrop-blur-[2px]">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#E6E6E6] bg-white shadow-2xl">
        {/* Header */}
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

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto px-6 py-5"
        >
          <div className="space-y-5">
            {/* Name */}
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

            {/* Description */}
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

            {/* Price + Category */}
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

            {/* Image */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                Image URL
              </label>

              <input
                type="url"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://..."
                disabled={loading}
                className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white px-3 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
              />

              <p className="mt-1.5 text-[10px] text-[#AAAAAA]">
                Image upload can be added later.
              </p>
            </div>

            {/* Veg / Non-Veg */}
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

            {/* Availability + Sort order */}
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

            {/* Error */}
            {formError && (
              <div className="rounded-lg border border-[#F0D2D2] bg-[#FFF7F7] px-3.5 py-3">
                <p className="text-xs text-[#B64A4A]">{formError}</p>
              </div>
            )}
          </div>

          {/* Footer */}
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
