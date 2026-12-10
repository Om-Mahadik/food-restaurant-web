"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  X,
  Pencil,
  Trash2,
  Power,
  FolderOpen,
  ChevronDown,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
  Utensils,
  Save,
  ArrowUpDown,
  CheckCircle2,
} from "lucide-react";
import { useParams } from "next/navigation";

import { useAuth } from "@/context/AuthContext";
import CategoryForm from "@/modules/menu/components/CategoryForm";

import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "@/modules/menu/services/category.service";

import type { Category } from "@/modules/menu/types/category";

export default function CategoriesPage() {
  const params = useParams<{ tenantSlug: string }>();
  const { session } = useAuth();

  const tenantSlug = params.tenantSlug;
  const token = session?.token;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [drawerClosing, setDrawerClosing] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const [toast, setToast] = useState("");
  const [toastVisible, setToastVisible] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastEnterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [sortMode, setSortMode] = useState(false);
  const [orderChanged, setOrderChanged] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const [deleteCategoryTarget, setDeleteCategoryTarget] =
    useState<Category | null>(null);

  const [deleteChoiceRequired, setDeleteChoiceRequired] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    loadCategories();
  }, [token, tenantSlug]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (toastEnterTimerRef.current) clearTimeout(toastEnterTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;

    setToastVisible(false);

    toastEnterTimerRef.current = setTimeout(() => {
      setToastVisible(true);
    }, 30);

    toastTimerRef.current = setTimeout(() => {
      setToastVisible(false);

      toastTimerRef.current = setTimeout(() => {
        setToast("");
      }, 300);
    }, 3200);

    return () => {
      if (toastEnterTimerRef.current) {
        clearTimeout(toastEnterTimerRef.current);
      }
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [toast]);

  useEffect(() => {
    if (!formOpen && !deleteChoiceRequired) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (deleteChoiceRequired) {
          closeDeleteModal();
        } else {
          closeForm();
        }
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [formOpen, deleteChoiceRequired, saving, deleteLoading, drawerClosing]);

  async function loadCategories() {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const response = await getCategories(tenantSlug, token);

      setCategories(
        [...response.data].sort((a, b) => a.sortOrder - b.sortOrder),
      );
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
    setDrawerClosing(false);
    setFormOpen(true);
  }

  function openEditForm(category: Category) {
    setEditingCategory(category);
    setDrawerClosing(false);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving || drawerClosing) return;
    setDrawerClosing(true);
  }

  function finishClosingDrawer() {
    if (!drawerClosing) return;

    setFormOpen(false);
    setDrawerClosing(false);
    setEditingCategory(null);
  }

  function showSuccessToast(message: string) {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    if (toastEnterTimerRef.current) clearTimeout(toastEnterTimerRef.current);

    setToastVisible(false);
    setToast(message);
  }

  function dismissToast() {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    if (toastEnterTimerRef.current) clearTimeout(toastEnterTimerRef.current);

    setToastVisible(false);

    toastTimerRef.current = setTimeout(() => {
      setToast("");
    }, 300);
  }

  async function handleSave(data: FormData) {
    if (!token) return;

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
          current
            .map((category) =>
              category._id === editingCategory._id ? response.data : category,
            )
            .sort((a, b) => a.sortOrder - b.sortOrder),
        );

        setFormOpen(false);
        setDrawerClosing(false);
        setEditingCategory(null);
      } else {
        const response = await createCategory(tenantSlug, data, token);

        setCategories((current) =>
          [...current, response.data].sort((a, b) => a.sortOrder - b.sortOrder),
        );

        setFormOpen(false);
        setDrawerClosing(false);
        setEditingCategory(null);

        showSuccessToast("Category created successfully");
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to save category",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(category: Category) {
    if (!token) return;

    try {
      setError("");

      const formData = new FormData();
      formData.append("isActive", String(!category.isActive));

      const response = await updateCategory(
        tenantSlug,
        category._id,
        formData,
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
    if (!token || deleteLoading) return;

    try {
      setError("");
      setDeleteLoading(true);

      await deleteCategory(tenantSlug, category._id, token);

      setCategories((current) =>
        current.filter((item) => item._id !== category._id),
      );

      setExpandedCategory(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";

      if (message.toLowerCase().includes("menu items")) {
        setDeleteCategoryTarget(category);
        setDeleteChoiceRequired(true);
      } else {
        setError(message || "Failed to delete category");
      }
    } finally {
      setDeleteLoading(false);
    }
  }

  async function confirmDelete(deleteItems: boolean) {
    if (!deleteCategoryTarget || !token) return;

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
    if (deleteLoading) return;

    setDeleteCategoryTarget(null);
    setDeleteChoiceRequired(false);
  }

  function moveCategory(fromIndex: number, toIndex: number) {
    if (toIndex < 0 || toIndex >= categories.length || fromIndex === toIndex) {
      return;
    }

    setCategories((current) => {
      const updated = [...current];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      return updated;
    });

    setOrderChanged(true);
  }

  async function saveOrder() {
    if (!token || !orderChanged) return;

    try {
      setSaving(true);
      setError("");

      await Promise.all(
        categories.map((category, index) => {
          const formData = new FormData();
          formData.append("sortOrder", String(index + 1));

          return updateCategory(tenantSlug, category._id, formData, token);
        }),
      );

      setCategories((current) =>
        current.map((category, index) => ({
          ...category,
          sortOrder: index + 1,
        })),
      );

      setOrderChanged(false);
      setSortMode(false);
      setDraggedIndex(null);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to save category order",
      );
    } finally {
      setSaving(false);
    }
  }

  function cancelSort() {
    setCategories((current) =>
      [...current].sort((a, b) => a.sortOrder - b.sortOrder),
    );

    setOrderChanged(false);
    setSortMode(false);
    setDraggedIndex(null);
  }

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return categories.filter(
      (category) =>
        !query ||
        category.name.toLowerCase().includes(query) ||
        category.description?.toLowerCase().includes(query),
    );
  }, [categories, search]);

  return (
    <div className="min-h-full pb-10 text-[#171717]">
      {error && (
        <div className="mt-2 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm leading-6 text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            className="shrink-0 text-red-500"
          >
            <X size={19} />
          </button>
        </div>
      )}

      <section className="mt-1">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Your Categories
            </h2>

            <p className="mt-1.5 text-sm text-[#888888]">
              {categories.length} categories in your menu
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {!sortMode ? (
              <>
                <button
                  type="button"
                  onClick={openCreateForm}
                  disabled={loading || saving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#333333] active:scale-95 disabled:opacity-40 sm:h-12 sm:px-4"
                >
                  <Plus size={18} strokeWidth={2.3} />
                  Add
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSortMode(true);
                    setExpandedCategory(null);
                    setSearch("");
                  }}
                  disabled={categories.length < 2 || loading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 text-sm font-semibold text-[#444444] transition hover:bg-[#F7F7F7] disabled:opacity-40 sm:h-12 sm:px-4"
                >
                  <ArrowUpDown size={18} />
                  Sort
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={cancelSort}
                  disabled={saving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 text-sm font-semibold text-[#666666] transition hover:bg-[#F7F7F7] disabled:opacity-40 sm:h-12 sm:px-4"
                >
                  <X size={18} />
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={saveOrder}
                  disabled={!orderChanged || saving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-3.5 text-sm font-semibold text-white transition hover:bg-[#333333] disabled:opacity-40 sm:h-12 sm:px-4"
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save"}
                </button>
              </>
            )}
          </div>
        </div>

        {!sortMode && (
          <div className="relative mt-6">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#AAAAAA]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search categories..."
              className="h-13 w-full rounded-xl border border-[#E6E6E6] bg-white pl-12 pr-11 text-base outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-4 focus:ring-black/[0.035]"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#999999]"
              >
                <X size={18} />
              </button>
            )}
          </div>
        )}

        {sortMode && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8E8E8] bg-[#F8F8F8] px-4 py-4">
            <div className="flex items-center gap-3">
              <GripVertical size={21} className="shrink-0 text-[#777777]" />
              <p className="text-sm leading-6 text-[#666666]">
                Drag categories or use the arrows to rearrange them.
              </p>
            </div>

            <button
              type="button"
              onClick={saveOrder}
              disabled={!orderChanged || saving}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#171717] px-4 text-sm font-semibold text-white transition hover:bg-[#333333] disabled:opacity-40"
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Order"}
            </button>
          </div>
        )}

        <div className="mt-5 space-y-3">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex h-[94px] animate-pulse items-center gap-4 rounded-2xl border border-[#EEEEEE] bg-white p-4"
              >
                <div className="h-16 w-16 rounded-xl bg-[#EEEEEE]" />

                <div className="flex-1 space-y-3">
                  <div className="h-4 w-2/5 rounded bg-[#EEEEEE]" />
                  <div className="h-3 w-1/4 rounded bg-[#F2F2F2]" />
                </div>
              </div>
            ))
          ) : filteredCategories.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#DDDDDD] bg-[#FCFCFC] px-5 text-center">
              <FolderOpen size={34} className="text-[#AAAAAA]" />

              <h3 className="mt-5 text-base font-semibold">
                {search ? "No categories found" : "No categories yet"}
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-6 text-[#888888]">
                {search
                  ? "Try searching with a different name."
                  : "Add your first category to start organizing your menu."}
              </p>

              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-4 text-sm font-semibold text-[#333333]"
                >
                  Clear search
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="mt-4 text-sm font-semibold text-[#333333]"
                >
                  + Add Category
                </button>
              )}
            </div>
          ) : (
            filteredCategories.map((category) => {
              const actualIndex = categories.findIndex(
                (item) => item._id === category._id,
              );

              return (
                <CategoryRow
                  key={category._id}
                  category={category}
                  index={actualIndex}
                  totalCategories={categories.length}
                  expanded={expandedCategory === category._id}
                  sortMode={sortMode}
                  dragged={draggedIndex === actualIndex}
                  onExpand={() =>
                    setExpandedCategory((current) =>
                      current === category._id ? null : category._id,
                    )
                  }
                  onEdit={openEditForm}
                  onDelete={handleDeleteRequest}
                  onToggleActive={handleToggleActive}
                  onMove={moveCategory}
                  onDragStart={() => setDraggedIndex(actualIndex)}
                  onDragOver={(event) => {
                    event.preventDefault();

                    if (draggedIndex !== null && draggedIndex !== actualIndex) {
                      moveCategory(draggedIndex, actualIndex);
                      setDraggedIndex(actualIndex);
                    }
                  }}
                  onDragEnd={() => setDraggedIndex(null)}
                  deleteLoading={deleteLoading}
                />
              );
            })
          )}
        </div>
      </section>

      {/* BOTTOM CATEGORY DRAWER */}
      {formOpen && (
        <div
          className={`category-drawer-overlay fixed inset-0 z-[100] flex items-end justify-center bg-black/45 backdrop-blur-[3px] ${
            drawerClosing ? "is-closing" : ""
          }`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-drawer-title"
            className={`category-drawer-panel relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-[#EAEAEA] bg-white shadow-2xl sm:max-w-[680px] sm:rounded-t-[30px] ${
              drawerClosing ? "is-closing" : ""
            }`}
            onMouseDown={(event) => event.stopPropagation()}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget && drawerClosing) {
                finishClosingDrawer();
              }
            }}
          >
            <div className="flex shrink-0 justify-center pb-1 pt-3 sm:pt-4">
              <div className="h-1.5 w-12 rounded-full bg-[#DADADA]" />
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#EEEEEE] px-5 pb-5 pt-3 sm:px-8 sm:pb-6">
              <h3
                id="category-drawer-title"
                className="text-2xl font-semibold tracking-tight text-[#171717] sm:text-3xl"
              >
                {editingCategory ? "Edit category" : "Add new category"}
              </h3>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving || drawerClosing}
                aria-label="Close drawer"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4F4F4] text-[#555555] transition hover:bg-[#EAEAEA] disabled:opacity-50 sm:h-11 sm:w-11"
              >
                <X size={21} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <CategoryForm
                category={editingCategory}
                loading={saving}
                onSubmit={handleSave}
                onCancel={closeForm}
              />
            </div>
          </div>

          <style jsx>{`
            .category-drawer-overlay {
              animation: categoryOverlayIn 220ms ease-out both;
            }

            .category-drawer-panel {
              animation: categoryDrawerIn 380ms cubic-bezier(0.22, 1, 0.36, 1)
                both;
              will-change: transform;
            }

            .category-drawer-overlay.is-closing {
              animation: categoryOverlayOut 260ms ease-in both;
              pointer-events: none;
            }

            .category-drawer-panel.is-closing {
              animation: categoryDrawerOut 260ms cubic-bezier(0.4, 0, 1, 1) both;
            }

            @keyframes categoryOverlayIn {
              from {
                opacity: 0;
              }
              to {
                opacity: 1;
              }
            }

            @keyframes categoryDrawerIn {
              from {
                transform: translateY(100%);
              }
              to {
                transform: translateY(0);
              }
            }

            @keyframes categoryOverlayOut {
              from {
                opacity: 1;
              }
              to {
                opacity: 0;
              }
            }

            @keyframes categoryDrawerOut {
              from {
                transform: translateY(0);
              }
              to {
                transform: translateY(100%);
              }
            }

            @media (prefers-reduced-motion: reduce) {
              .category-drawer-overlay,
              .category-drawer-panel {
                animation-duration: 1ms !important;
              }
            }
          `}</style>
        </div>
      )}

      {/* SUCCESS TOAST */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-5 z-[150] flex justify-center px-4 sm:top-8">
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex w-full max-w-[420px] items-center gap-3.5 rounded-2xl border border-[#E8E8E8] bg-white p-4 shadow-[0_12px_45px_rgba(0,0,0,0.13)]"
            style={{
              opacity: toastVisible ? 1 : 0,
              transform: toastVisible
                ? "translateY(0) scale(1)"
                : "translateY(-18px) scale(0.96)",
              transition:
                "opacity 280ms ease, transform 380ms cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF8EF] text-[#199653]">
              <CheckCircle2 size={23} strokeWidth={2.2} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold tracking-tight text-[#171717]">
                Success
              </p>
              <p className="mt-0.5 text-sm text-[#777777]">{toast}</p>
            </div>

            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#999999] transition hover:bg-[#F3F3F3] hover:text-[#333333]"
            >
              <X size={17} />
            </button>
          </div>
        </div>
      )}

      {/* DELETE CHOICE MODAL */}
      {deleteChoiceRequired && deleteCategoryTarget && (
        <div
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/45 px-0 backdrop-blur-[3px] sm:items-center sm:px-4 sm:py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDeleteModal();
          }}
        >
          <div className="w-full rounded-t-[24px] border border-[#EAEAEA] bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-2xl sm:p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={21} />
            </div>

            <h3 className="mt-5 text-xl font-semibold tracking-tight">
              Delete category?
            </h3>

            <p className="mt-3 text-base leading-7 text-[#777777]">
              <span className="font-semibold text-[#222222]">
                {deleteCategoryTarget.name}
              </span>{" "}
              contains menu items. Choose what should happen to them.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => confirmDelete(false)}
                className="w-full rounded-xl border border-[#E5E5E5] p-4 text-left transition hover:border-[#BBBBBB] hover:bg-[#FAFAFA] disabled:opacity-50"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-base font-semibold text-[#222222]">
                    Keep menu items
                  </p>
                  <FolderOpen size={19} className="text-[#777777]" />
                </div>

                <p className="mt-2 text-sm leading-6 text-[#888888]">
                  Remove the category and keep its menu items as uncategorized.
                </p>
              </button>

              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => confirmDelete(true)}
                className="w-full rounded-xl border border-red-200 bg-red-50/60 p-4 text-left transition hover:bg-red-50 disabled:opacity-50"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-base font-semibold text-red-700">
                    Delete menu items too
                  </p>
                  <Trash2 size={19} className="text-red-500" />
                </div>

                <p className="mt-2 text-sm leading-6 text-red-500/80">
                  Permanently delete this category and all its menu items.
                </p>
              </button>
            </div>

            <button
              type="button"
              disabled={deleteLoading}
              onClick={closeDeleteModal}
              className="mt-5 h-12 w-full rounded-xl border border-[#E5E5E5] text-base font-semibold text-[#555555] transition hover:bg-[#F7F7F7] disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -----------------------------------------
   CATEGORY ROW
----------------------------------------- */

function CategoryRow({
  category,
  index,
  totalCategories,
  expanded,
  sortMode,
  dragged,
  onExpand,
  onEdit,
  onDelete,
  onToggleActive,
  onMove,
  onDragStart,
  onDragOver,
  onDragEnd,
  deleteLoading,
}: {
  category: Category;
  index: number;
  totalCategories: number;
  expanded: boolean;
  sortMode: boolean;
  dragged: boolean;
  onExpand: () => void;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  onToggleActive: (category: Category) => void;
  onMove: (from: number, to: number) => void;
  onDragStart: () => void;
  onDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  deleteLoading: boolean;
}) {
  const [imageError, setImageError] = useState(false);

  const hasImage = Boolean(category.image) && !imageError;

  return (
    <div
      draggable={sortMode}
      onDragStart={sortMode ? onDragStart : undefined}
      onDragOver={sortMode ? onDragOver : undefined}
      onDragEnd={sortMode ? onDragEnd : undefined}
      className={`overflow-hidden rounded-2xl border bg-white transition ${
        dragged
          ? "border-[#777777] opacity-50 shadow-lg"
          : expanded
            ? "border-[#D8D8D8] shadow-sm"
            : "border-[#EAEAEA] hover:border-[#DCDCDC]"
      }`}
    >
      <div className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
        {sortMode && (
          <div className="flex shrink-0 flex-col items-center gap-1">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => onMove(index, index - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#777777] transition hover:bg-[#F3F3F3] disabled:opacity-25"
              title="Move up"
            >
              <ArrowUp size={17} />
            </button>

            <GripVertical size={20} className="cursor-grab text-[#999999]" />

            <button
              type="button"
              disabled={index === totalCategories - 1}
              onClick={() => onMove(index, index + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#777777] transition hover:bg-[#F3F3F3] disabled:opacity-25"
              title="Move down"
            >
              <ArrowDown size={17} />
            </button>
          </div>
        )}

        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F0F0F0] sm:h-[76px] sm:w-[76px]">
          {hasImage ? (
            <img
              src={category.image}
              alt={category.name}
              onError={() => setImageError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#AAAAAA]">
              {imageError ? <ImageIcon size={25} /> : <Utensils size={25} />}
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={sortMode}
          onClick={onExpand}
          className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left disabled:cursor-default"
        >
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-[#222222] sm:text-lg">
              {category.name}
            </h3>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  category.isActive ? "bg-emerald-500" : "bg-[#BBBBBB]"
                }`}
              />

              <span className="text-xs font-medium text-[#888888] sm:text-sm">
                {category.isActive ? "Active" : "Inactive"}
              </span>

              <span className="text-xs text-[#CCCCCC]">•</span>

              <span className="text-xs text-[#888888] sm:text-sm">
                Order {category.sortOrder}
              </span>
            </div>
          </div>

          {!sortMode && (
            <ChevronDown
              size={21}
              className={`shrink-0 text-[#999999] transition-transform duration-200 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          )}
        </button>
      </div>

      {expanded && !sortMode && (
        <div className="border-t border-[#EEEEEE] bg-[#FCFCFC] px-4 pb-5 pt-4 sm:px-5">
          <p className="text-sm leading-6 text-[#777777]">
            {category.description?.trim() ||
              "No description added for this category."}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onEdit(category)}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#171717] px-4 text-sm font-semibold text-white transition hover:bg-[#333333]"
            >
              <Pencil size={16} />
              Edit
            </button>

            <button
              type="button"
              onClick={() => onToggleActive(category)}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E5E5E5] bg-white px-4 text-sm font-semibold text-[#555555] transition hover:bg-[#F3F3F3]"
            >
              <Power size={16} />
              {category.isActive ? "Deactivate" : "Activate"}
            </button>

            <button
              type="button"
              disabled={deleteLoading}
              onClick={() => onDelete(category)}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-red-100 bg-white px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
