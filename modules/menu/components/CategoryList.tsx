"use client";

import {
  Edit2,
  Image as ImageIcon,
  MoreHorizontal,
  Trash2,
} from "lucide-react";

import type { Category } from "../types/category";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace("/api/v1", "") ??
  "http://localhost:5000";

function getCategoryImageUrl(image?: string) {
  if (!image) {
    return null;
  }

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_BASE_URL}${image}`;
}

interface CategoryListProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  onToggleActive: (category: Category) => void;
}

export default function CategoryList({
  categories,
  onEdit,
  onDelete,
  onToggleActive,
}: CategoryListProps) {
  if (categories.length === 0) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[#DCDCDC] bg-white">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F3F3] text-[#777777]">
          <ImageIcon size={17} strokeWidth={1.7} />
        </div>

        <p className="text-sm font-medium text-[#333333]">No categories yet</p>

        <p className="mt-1 text-xs text-[#999999]">
          Create your first category to start building your menu.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E8E8E8] bg-white">
      {/* Header */}
      <div className="grid grid-cols-[1fr_180px_100px_48px] items-center border-b border-[#EEEEEE] bg-[#FAFAFA] px-5 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#999999]">
          Category
        </p>

        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#999999]">
          Status
        </p>

        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#999999]">
          Order
        </p>

        <span />
      </div>

      {/* List */}
      <div className="max-h-[calc(100vh-360px)] overflow-y-auto">
        {categories.map((category) => {
          const imageUrl = getCategoryImageUrl(category.image);

          return (
            <div
              key={category._id}
              className="grid grid-cols-[1fr_180px_100px_48px] items-center border-b border-[#F0F0F0] px-5 py-3.5 last:border-b-0 hover:bg-[#FCFCFC]"
            >
              {/* Category */}
              <div className="flex min-w-0 items-center gap-3">
                {/* Image */}
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#E8E8E8] bg-[#F7F7F7]">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={category.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#AAAAAA]">
                      <ImageIcon size={17} strokeWidth={1.5} />
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#222222]">
                    {category.name}
                  </p>

                  {category.description ? (
                    <p className="mt-0.5 truncate text-xs text-[#999999]">
                      {category.description}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-xs text-[#C0C0C0]">
                      No description
                    </p>
                  )}
                </div>
              </div>

              {/* Status */}
              <div>
                <button
                  type="button"
                  onClick={() => onToggleActive(category)}
                  className={[
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1",
                    "text-[10px] font-medium transition",
                    category.isActive
                      ? "bg-[#EDF8EF] text-[#3D8749] hover:bg-[#E5F5E8]"
                      : "bg-[#F2F2F2] text-[#888888] hover:bg-[#EAEAEA]",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "h-1.5 w-1.5 rounded-full",
                      category.isActive ? "bg-[#55A963]" : "bg-[#AAAAAA]",
                    ].join(" ")}
                  />

                  {category.isActive ? "Active" : "Inactive"}
                </button>
              </div>

              {/* Sort order */}
              <p className="text-xs text-[#666666]">{category.sortOrder}</p>

              {/* Actions */}
              <div className="relative flex justify-end">
                <details className="group">
                  <summary className="flex h-8 w-8 cursor-pointer list-none items-center justify-center rounded-md text-[#999999] transition hover:bg-[#F5F5F5] hover:text-[#333333]">
                    <MoreHorizontal size={16} strokeWidth={1.8} />
                  </summary>

                  <div className="absolute right-0 top-9 z-20 w-32 rounded-lg border border-[#E5E5E5] bg-white p-1 shadow-lg">
                    <button
                      type="button"
                      onClick={() => onEdit(category)}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#444444] hover:bg-[#F5F5F5]"
                    >
                      <Edit2 size={13} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(category)}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#D94A4A] hover:bg-[#FFF3F3]"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </details>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
