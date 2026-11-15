"use client";

import { useEffect, useState } from "react";
import { Plus, RefreshCw, Search, X } from "lucide-react";
import { useParams } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

import CategoryList from "@/modules/menu/components/CategoryList";
import CategoryForm from "@/modules/menu/components/CategoryForm";

import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "@/modules/menu/services/category.service";

import type {
  Category,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from "@/modules/menu/types/category";

export default function CategoriesPage() {
  const params = useParams<{
    tenantSlug: string;
  }>();

  const { session } = useAuth();

  const tenantSlug = params.tenantSlug;
  const token = session?.token;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [deleteCategoryTarget, setDeleteCategoryTarget] =
    useState<Category | null>(null);

  const [deleteChoiceRequired, setDeleteChoiceRequired] = useState(false);
  const [deleteMenuItemCount, setDeleteMenuItemCount] = useState(0);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      return;
    }

    loadCategories();
  }, [token, tenantSlug]);

  async function loadCategories() {
    if (!token) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getCategories(tenantSlug, token);

      setCategories(response.data);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load categories",
      );
    } finally {
      setLoading(false);
    }
  }

  function openCreateForm() {
    setEditingCategory(null);
    setFormOpen(true);
  }

  function openEditForm(category: Category) {
    setEditingCategory(category);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) {
      return;
    }

    setFormOpen(false);
    setEditingCategory(null);
  }

  async function handleSave(
    data: CreateCategoryPayload | UpdateCategoryPayload,
  ) {
    if (!token) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingCategory) {
        const response = await updateCategory(
          tenantSlug,
          editingCategory._id,
          data,
          token,
        );

        setCategories((current) =>
          current.map((category) =>
            category._id === editingCategory._id ? response.data : category,
          ),
        );
      } else {
        const response = await createCategory(
          tenantSlug,
          data as CreateCategoryPayload,
          token,
        );

        setCategories((current) =>
          [...current, response.data].sort((a, b) => a.sortOrder - b.sortOrder),
        );
      }

      closeForm();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to save category",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(category: Category) {
    if (!token) {
      return;
    }

    try {
      setError("");

      const response = await updateCategory(
        tenantSlug,
        category._id,
        {
          isActive: !category.isActive,
        },
        token,
      );

      setCategories((current) =>
        current.map((item) =>
          item._id === category._id ? response.data : item,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to update category",
      );
    }
  }

  async function handleDeleteRequest(category: Category) {
    if (!token) {
      return;
    }

    try {
      setError("");
      setDeleteLoading(true);

      await deleteCategory(tenantSlug, category._id, token);

      setCategories((current) =>
        current.filter((item) => item._id !== category._id),
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "";

      if (message.toLowerCase().includes("menu items")) {
        setDeleteCategoryTarget(category);
        setDeleteChoiceRequired(true);
        setDeleteMenuItemCount(0);
      } else {
        setError(message || "Failed to delete category");
      }
    } finally {
      setDeleteLoading(false);
    }
  }

  async function confirmDelete(deleteItems: boolean) {
    if (!deleteCategoryTarget || !token) {
      return;
    }

    try {
      setDeleteLoading(true);
      setError("");

      await deleteCategory(
        tenantSlug,
        deleteCategoryTarget._id,
        token,
        deleteItems,
      );

      setCategories((current) =>
        current.filter((item) => item._id !== deleteCategoryTarget._id),
      );

      closeDeleteModal();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to delete category",
      );
    } finally {
      setDeleteLoading(false);
    }
  }

  function closeDeleteModal() {
    if (deleteLoading) {
      return;
    }

    setDeleteCategoryTarget(null);
    setDeleteChoiceRequired(false);
    setDeleteMenuItemCount(0);
  }

  const filteredCategories = categories.filter((category) => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return true;
    }

    return (
      category.name.toLowerCase().includes(query) ||
      category.description?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="flex min-h-full flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-6 border-b border-[#EAEAEA] pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#171717]">
            Categories
          </h1>

          <p className="mt-1 text-xs text-[#888888]">
            Organize your restaurant menu into sections.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#111111] px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-[#252525]"
        >
          <Plus size={15} strokeWidth={2} />
          Add Category
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-5 flex items-center justify-between rounded-lg border border-[#F0D2D2] bg-[#FFF7F7] px-4 py-3">
          <p className="text-xs text-[#B64A4A]">{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-4 text-[#B64A4A] transition hover:text-[#8F3030]"
            title="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search
            size={15}
            strokeWidth={1.8}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#AAAAAA]"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search categories..."
            className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white pl-9 pr-3 text-xs text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5"
          />
        </div>

        <button
          type="button"
          onClick={loadCategories}
          disabled={loading}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E2E2] bg-white text-[#777777] transition hover:bg-[#F7F7F7] disabled:opacity-50"
          title="Refresh categories"
        >
          <RefreshCw
            size={15}
            strokeWidth={1.8}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {/* Results information */}
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] text-[#999999]">
          {search
            ? `${filteredCategories.length} result${
                filteredCategories.length === 1 ? "" : "s"
              }`
            : `${categories.length} categor${
                categories.length === 1 ? "y" : "ies"
              }`}
        </p>

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="text-[11px] font-medium text-[#777777] transition hover:text-[#222222]"
          >
            Clear search
          </button>
        )}
      </div>

      {/* Category list */}
      <div className="mt-3 min-h-0 flex-1">
        {loading ? (
          <div className="overflow-hidden rounded-xl border border-[#E8E8E8] bg-white">
            <div className="space-y-px p-1">
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="h-[68px] animate-pulse rounded-lg bg-[#F5F5F5]"
                />
              ))}
            </div>
          </div>
        ) : (
          <CategoryList
            categories={filteredCategories}
            onEdit={openEditForm}
            onDelete={handleDeleteRequest}
            onToggleActive={handleToggleActive}
          />
        )}
      </div>

      {/* Create / Edit modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-xl border border-[#E6E6E6] bg-white p-6 shadow-2xl">
            <div className="mb-5">
              <h3 className="text-base font-semibold text-[#171717]">
                {editingCategory ? "Edit category" : "Create category"}
              </h3>

              <p className="mt-1 text-xs text-[#999999]">
                {editingCategory
                  ? "Update the category details."
                  : "Add a new section to your restaurant menu."}
              </p>
            </div>

            <CategoryForm
              category={editingCategory}
              loading={saving}
              onSubmit={handleSave}
              onCancel={closeForm}
            />
          </div>
        </div>
      )}

      {/* Delete choice modal */}
      {deleteChoiceRequired && deleteCategoryTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-xl border border-[#E6E6E6] bg-white p-6 shadow-2xl">
            <div className="mb-5">
              <h3 className="text-base font-semibold text-[#171717]">
                Delete category?
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#666666]">
                <span className="font-medium text-[#222222]">
                  {deleteCategoryTarget.name}
                </span>{" "}
                contains
                {deleteMenuItemCount > 0
                  ? ` ${deleteMenuItemCount} menu item${
                      deleteMenuItemCount === 1 ? "" : "s"
                    }.`
                  : " menu items."}{" "}
                Choose what should happen to them.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => confirmDelete(false)}
                className="w-full rounded-lg border border-[#E1E1E1] px-4 py-3 text-left transition hover:bg-[#F7F7F7] disabled:opacity-50"
              >
                <p className="text-xs font-medium text-[#222222]">
                  Keep menu items
                </p>

                <p className="mt-1 text-[11px] leading-5 text-[#999999]">
                  Remove the category and keep the menu items as uncategorized.
                </p>
              </button>

              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => confirmDelete(true)}
                className="w-full rounded-lg border border-[#F0D3D3] bg-[#FFF8F8] px-4 py-3 text-left transition hover:bg-[#FFF0F0] disabled:opacity-50"
              >
                <p className="text-xs font-medium text-[#C04444]">
                  Delete menu items too
                </p>

                <p className="mt-1 text-[11px] leading-5 text-[#A66A6A]">
                  Permanently remove the category and all of its menu items.
                </p>
              </button>
            </div>

            <button
              type="button"
              disabled={deleteLoading}
              onClick={closeDeleteModal}
              className="mt-4 w-full rounded-lg border border-[#E1E1E1] px-4 py-2.5 text-xs font-medium text-[#555555] transition hover:bg-[#F7F7F7] disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
