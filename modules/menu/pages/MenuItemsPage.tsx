"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  X,
  Pencil,
  Trash2,
  Utensils,
  ArrowUpDown,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Check,
  Loader2,
} from "lucide-react";
import { useParams } from "next/navigation";

import { useAuth } from "@/context/AuthContext";
import MenuItemForm from "../components/MenuItemForm";

import { getCategories } from "../services/category.service";
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItems,
  updateMenuItem,
} from "../services/menuItem.service";

import type { Category } from "../types/category";
import type { MenuItem } from "../types/menuItem";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1"
)
  .replace(/\/+$/, "")
  .replace(/\/api\/v1$/, "");

function getMenuImageUrl(image?: string | null) {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_URL}${image.startsWith("/") ? image : `/${image}`}`;
}

type CategoryOrders = Record<string, string[]>;

function getSortedCategoryItems(
  items: MenuItem[],
  categoryId: string,
): MenuItem[] {
  return items
    .filter((item) => item.categoryId === categoryId)
    .sort((a, b) => {
      const orderDifference = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);

      if (orderDifference !== 0) return orderDifference;

      return (a.createdAt || "").localeCompare(b.createdAt || "");
    });
}

function createCategoryOrders(items: MenuItem[]): CategoryOrders {
  const categoryIds = [...new Set(items.map((item) => item.categoryId))];

  const orders: CategoryOrders = {};

  categoryIds.forEach((categoryId) => {
    orders[categoryId] = getSortedCategoryItems(items, categoryId).map(
      (item) => item._id,
    );
  });

  return orders;
}

export default function MenuItemsPage() {
  const params = useParams<{ tenantSlug: string }>();
  const tenantSlug = params.tenantSlug;

  const { session } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Sorting state
  const [sortMode, setSortMode] = useState(false);
  const [sortCategoryId, setSortCategoryId] = useState("");
  const [categoryOrders, setCategoryOrders] = useState<CategoryOrders>({});
  const [originalOrders, setOriginalOrders] = useState<CategoryOrders>({});
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.token) return;

    loadMenu();
  }, [tenantSlug, session?.token]);

  async function loadMenu() {
    if (!session?.token) return;

    try {
      setLoading(true);
      setError("");

      const [categoriesResponse, menuItemsResponse] = await Promise.all([
        getCategories(tenantSlug, session.token),
        getMenuItems(tenantSlug, session.token),
      ]);

      setCategories(categoriesResponse.data);
      setMenuItems(menuItemsResponse.data);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to load menu");
    } finally {
      setLoading(false);
    }
  }

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategoryId === "all" || item.categoryId === selectedCategoryId;

      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [menuItems, selectedCategoryId, search]);

  const sortingItems = useMemo(() => {
    if (!sortCategoryId) return [];

    const itemMap = new Map(menuItems.map((item) => [item._id, item]));
    const orderedIds = categoryOrders[sortCategoryId] || [];

    return orderedIds
      .map((id) => itemMap.get(id))
      .filter((item): item is MenuItem => Boolean(item));
  }, [menuItems, categoryOrders, sortCategoryId]);

  const hasOrderChanges = useMemo(() => {
    return Object.keys(categoryOrders).some((categoryId) => {
      const current = categoryOrders[categoryId] || [];
      const original = originalOrders[categoryId] || [];

      return (
        current.length !== original.length ||
        current.some((id, index) => id !== original[index])
      );
    });
  }, [categoryOrders, originalOrders]);

  function getCategoryName(categoryId: string) {
    return (
      categories.find((category) => category._id === categoryId)?.name ||
      "Uncategorized"
    );
  }

  function getCategoryCount(categoryId: string) {
    return menuItems.filter((item) => item.categoryId === categoryId).length;
  }

  function openCreateForm() {
    setEditingItem(null);
    setFormOpen(true);
  }

  function openEditForm(item: MenuItem) {
    setEditingItem(item);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;

    setFormOpen(false);
    setEditingItem(null);
  }

  // -----------------------------------------
  // CREATE / UPDATE MENU ITEM
  // -----------------------------------------

  async function handleSaveItem(data: FormData) {
    if (!session?.token) return;

    try {
      setSaving(true);
      setError("");

      if (editingItem) {
        const response = await updateMenuItem(
          tenantSlug,
          editingItem._id,
          data,
          session.token,
        );

        setMenuItems((current) =>
          current.map((item) =>
            item._id === editingItem._id ? response.data : item,
          ),
        );
      } else {
        const response = await createMenuItem(tenantSlug, data, session.token);

        setMenuItems((current) => [...current, response.data]);
      }

      setFormOpen(false);
      setEditingItem(null);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to save menu item",
      );
    } finally {
      setSaving(false);
    }
  }

  // -----------------------------------------
  // TOGGLE AVAILABILITY
  // -----------------------------------------

  async function handleToggleAvailability(item: MenuItem) {
    if (!session?.token) return;

    try {
      setError("");

      const payload = new FormData();
      payload.append("isAvailable", String(!item.isAvailable));

      const response = await updateMenuItem(
        tenantSlug,
        item._id,
        payload,
        session.token,
      );

      setMenuItems((current) =>
        current.map((menuItem) =>
          menuItem._id === item._id ? response.data : menuItem,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update availability",
      );
    }
  }

  // -----------------------------------------
  // DELETE MENU ITEM
  // -----------------------------------------

  async function handleDelete(item: MenuItem) {
    if (!session?.token) return;

    const confirmed = window.confirm(
      `Delete "${item.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteMenuItem(tenantSlug, item._id, session.token);

      setMenuItems((current) =>
        current.filter((menuItem) => menuItem._id !== item._id),
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to delete menu item",
      );
    }
  }

  // -----------------------------------------
  // SORTING
  // -----------------------------------------

  function enterSortMode() {
    if (categories.length === 0) {
      setError("Create a category before sorting menu items.");
      return;
    }

    const firstCategory = categories[0]._id;
    const orders = createCategoryOrders(menuItems);

    // Ensure categories with no items also have an order array.
    categories.forEach((category) => {
      if (!orders[category._id]) {
        orders[category._id] = [];
      }
    });

    setOriginalOrders(
      Object.fromEntries(
        Object.entries(orders).map(([key, value]) => [key, [...value]]),
      ),
    );

    setCategoryOrders(orders);
    setSortCategoryId(firstCategory);
    setSortMode(true);
    setSearch("");
    setError("");
    setDraggedItemId(null);
  }

  function cancelSortMode() {
    setCategoryOrders({});
    setOriginalOrders({});
    setSortCategoryId("");
    setDraggedItemId(null);
    setSortMode(false);
    setError("");
  }

  function moveItem(itemId: string, direction: -1 | 1) {
    setCategoryOrders((current) => {
      const order = [...(current[sortCategoryId] || [])];
      const currentIndex = order.indexOf(itemId);
      const nextIndex = currentIndex + direction;

      if (currentIndex === -1 || nextIndex < 0 || nextIndex >= order.length) {
        return current;
      }

      [order[currentIndex], order[nextIndex]] = [
        order[nextIndex],
        order[currentIndex],
      ];

      return {
        ...current,
        [sortCategoryId]: order,
      };
    });
  }

  function handleDragStart(
    event: React.DragEvent<HTMLDivElement>,
    itemId: string,
  ) {
    setDraggedItemId(itemId);

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", itemId);
  }

  function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }

  function handleDrop(
    event: React.DragEvent<HTMLDivElement>,
    targetItemId: string,
  ) {
    event.preventDefault();

    const sourceItemId =
      draggedItemId || event.dataTransfer.getData("text/plain");

    if (!sourceItemId || sourceItemId === targetItemId) return;

    setCategoryOrders((current) => {
      const order = [...(current[sortCategoryId] || [])];

      const sourceIndex = order.indexOf(sourceItemId);
      const targetIndex = order.indexOf(targetItemId);

      if (sourceIndex === -1 || targetIndex === -1) return current;

      order.splice(sourceIndex, 1);
      order.splice(targetIndex, 0, sourceItemId);

      return {
        ...current,
        [sortCategoryId]: order,
      };
    });

    setDraggedItemId(null);
  }

  async function saveSortOrder() {
    if (!session?.token) return;

    if (!hasOrderChanges) {
      cancelSortMode();
      return;
    }

    try {
      setSaving(true);
      setError("");

      const changedItems: {
        item: MenuItem;
        sortOrder: number;
      }[] = [];

      Object.entries(categoryOrders).forEach(([categoryId, order]) => {
        const original = originalOrders[categoryId] || [];

        const changed =
          order.length !== original.length ||
          order.some((id, index) => id !== original[index]);

        if (!changed) return;

        order.forEach((itemId, index) => {
          const item = menuItems.find((entry) => entry._id === itemId);

          if (item) {
            changedItems.push({
              item,
              sortOrder: index + 1,
            });
          }
        });
      });

      await Promise.all(
        changedItems.map(({ item, sortOrder }) => {
          const payload = new FormData();
          payload.append("sortOrder", String(sortOrder));

          return updateMenuItem(tenantSlug, item._id, payload, session.token);
        }),
      );

      // Update local menu order after successful API requests.
      const updatedOrders = new Map(
        changedItems.map(({ item, sortOrder }) => [item._id, sortOrder]),
      );

      setMenuItems((current) =>
        current.map((item) => {
          const newSortOrder = updatedOrders.get(item._id);

          return newSortOrder === undefined
            ? item
            : { ...item, sortOrder: newSortOrder };
        }),
      );

      setSortMode(false);
      setCategoryOrders({});
      setOriginalOrders({});
      setSortCategoryId("");
      setDraggedItemId(null);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to save menu item order",
      );
    } finally {
      setSaving(false);
    }
  }

  // -----------------------------------------
  // UI
  // -----------------------------------------

  return (
    <div className="min-h-full pb-10 text-[#171717]">
      <section className="mt-1">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Your Menu Items
            </h2>

            <p className="mt-1.5 text-sm text-[#888888]">
              {menuItems.length} items in your menu
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {sortMode ? (
              <>
                <button
                  type="button"
                  onClick={cancelSortMode}
                  disabled={saving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 text-sm font-semibold text-[#555555] transition hover:bg-[#F6F6F6] disabled:opacity-40 sm:h-12"
                >
                  <X size={17} />
                  <span>Cancel</span>
                </button>

                <button
                  type="button"
                  onClick={saveSortOrder}
                  disabled={saving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#333333] active:scale-95 disabled:opacity-40 sm:h-12 sm:px-4"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Check size={17} />
                  )}

                  <span>{saving ? "Saving..." : "Save Order"}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={enterSortMode}
                  disabled={loading || saving || menuItems.length < 2}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 text-sm font-semibold text-[#444444] transition hover:bg-[#F6F6F6] active:scale-95 disabled:opacity-40 sm:h-12"
                >
                  <ArrowUpDown size={17} />
                  Sort
                </button>

                <button
                  type="button"
                  onClick={openCreateForm}
                  disabled={loading || saving}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#171717] px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#333333] active:scale-95 disabled:opacity-40 sm:h-12 sm:px-4"
                >
                  <Plus size={18} strokeWidth={2.3} />
                  Add
                </button>
              </>
            )}
          </div>
        </div>

        {/* Sorting information */}
        {sortMode && (
          <div className="mt-5 rounded-2xl border border-[#E7E7E7] bg-[#FAFAFA] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#333333] shadow-sm">
                <ArrowUpDown size={19} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#222222]">
                  Arrange your menu
                </p>

                <p className="mt-1 text-xs leading-5 text-[#888888]">
                  Drag dishes to change their order. On mobile, use the arrow
                  buttons. Your changes are saved when you tap Save Order.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Search - normal mode only */}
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
              placeholder="Search menu items..."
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

        {/* Categories */}
        <div className="category-slider mt-5 flex gap-2 overflow-x-auto pb-2">
          {!sortMode && (
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
                selectedCategoryId === "all"
                  ? "border-[#171717] bg-[#171717] text-white"
                  : "border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#F7F7F7]"
              }`}
            >
              All items
              <span
                className={
                  selectedCategoryId === "all"
                    ? "text-white/60"
                    : "text-[#999999]"
                }
              >
                {menuItems.length}
              </span>
            </button>
          )}

          {categories.map((category) => {
            const active = sortMode
              ? sortCategoryId === category._id
              : selectedCategoryId === category._id;

            return (
              <button
                key={category._id}
                type="button"
                onClick={() => {
                  if (sortMode) {
                    setSortCategoryId(category._id);
                    setDraggedItemId(null);
                  } else {
                    setSelectedCategoryId(category._id);
                  }
                }}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
                  active
                    ? "border-[#171717] bg-[#171717] text-white"
                    : "border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#F7F7F7]"
                }`}
              >
                {category.name}

                <span className={active ? "text-white/60" : "text-[#999999]"}>
                  {getCategoryCount(category._id)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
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

        {/* Items */}
        <div className="mt-5 space-y-3">
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex h-[110px] animate-pulse items-center gap-4 rounded-2xl border border-[#EEEEEE] bg-white p-4"
              >
                <div className="h-[76px] w-[76px] rounded-xl bg-[#EEEEEE]" />

                <div className="flex-1 space-y-3">
                  <div className="h-4 w-2/5 rounded bg-[#EEEEEE]" />
                  <div className="h-3 w-1/4 rounded bg-[#F2F2F2]" />
                </div>
              </div>
            ))
          ) : sortMode ? (
            sortingItems.length === 0 ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#DDDDDD] bg-[#FCFCFC] px-5 text-center">
                <Utensils size={32} className="text-[#AAAAAA]" />

                <h3 className="mt-4 text-base font-semibold">
                  No items in this category
                </h3>

                <p className="mt-2 text-sm text-[#888888]">
                  Choose another category to arrange its dishes.
                </p>
              </div>
            ) : (
              sortingItems.map((item, index) => (
                <div
                  key={item._id}
                  draggable
                  onDragStart={(event) => handleDragStart(event, item._id)}
                  onDragOver={handleDragOver}
                  onDrop={(event) => handleDrop(event, item._id)}
                  onDragEnd={() => setDraggedItemId(null)}
                  className={`relative flex items-stretch gap-2 rounded-2xl transition-all ${
                    draggedItemId === item._id
                      ? "scale-[0.985] opacity-40"
                      : "opacity-100"
                  }`}
                >
                  <div className="flex w-10 shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-[#EAEAEA] bg-white text-[#777777] sm:w-12">
                    <GripVertical size={20} className="hidden sm:block" />

                    <span className="text-xs font-bold text-[#999999]">
                      {index + 1}
                    </span>

                    <div className="flex flex-col gap-1 sm:hidden">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveItem(item._id, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#555555] transition hover:bg-[#F2F2F2] disabled:opacity-25"
                        aria-label={`Move ${item.name} up`}
                      >
                        <ArrowUp size={17} />
                      </button>

                      <button
                        type="button"
                        disabled={index === sortingItems.length - 1}
                        onClick={() => moveItem(item._id, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#555555] transition hover:bg-[#F2F2F2] disabled:opacity-25"
                        aria-label={`Move ${item.name} down`}
                      >
                        <ArrowDown size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <MenuItemRow
                      item={item}
                      categoryName={getCategoryName(item.categoryId)}
                      sorting
                    />
                  </div>
                </div>
              ))
            )
          ) : filteredItems.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#DDDDDD] bg-[#FCFCFC] px-5 text-center">
              <Utensils size={34} className="text-[#AAAAAA]" />

              <h3 className="mt-5 text-lg font-semibold">
                {search ? "No menu items found" : "No menu items yet"}
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-6 text-[#888888]">
                {search
                  ? "Try searching with a different name."
                  : "Add your first dish to start building your restaurant menu."}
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
                  + Add menu item
                </button>
              )}
            </div>
          ) : (
            filteredItems.map((item) => (
              <MenuItemRow
                key={item._id}
                item={item}
                categoryName={getCategoryName(item.categoryId)}
                onEdit={openEditForm}
                onDelete={handleDelete}
                onToggleAvailability={handleToggleAvailability}
              />
            ))
          )}
        </div>

        {!loading && !sortMode && filteredItems.length > 0 && (
          <p className="mt-5 text-sm text-[#999999]">
            Showing {filteredItems.length} of {menuItems.length} menu items
          </p>
        )}

        {sortMode && sortingItems.length > 0 && (
          <p className="mt-5 text-center text-xs text-[#999999]">
            {sortingItems.length} dishes in {getCategoryName(sortCategoryId)}
          </p>
        )}
      </section>

      {/* Add / Edit Form */}

      {/* Add / Edit Drawer */}
      {formOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 backdrop-blur-[2px]"
          onClick={closeForm}
        >
          <div
            className="menu-form-drawer relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:mb-4 sm:max-h-[88dvh] sm:rounded-[28px]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="shrink-0 flex justify-center pb-2 pt-3 sm:hidden">
              <div className="h-1.5 w-12 rounded-full bg-[#DADADA]" />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <MenuItemForm
                item={editingItem}
                categories={categories}
                loading={saving}
                onSubmit={handleSaveItem}
                onCancel={closeForm}
              />
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .category-slider {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .category-slider::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}

/* -----------------------------------------
   MENU ITEM ROW
----------------------------------------- */

function MenuItemRow({
  item,
  categoryName,
  onEdit,
  onDelete,
  onToggleAvailability,
  sorting = false,
}: {
  item: MenuItem;
  categoryName: string;
  onEdit?: (item: MenuItem) => void;
  onDelete?: (item: MenuItem) => void;
  onToggleAvailability?: (item: MenuItem) => void;
  sorting?: boolean;
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      className={`rounded-2xl border border-[#EAEAEA] bg-white p-4 transition sm:p-5 ${
        sorting
          ? "cursor-grab border-[#E5E5E5] active:cursor-grabbing"
          : "hover:border-[#DCDCDC]"
      }`}
    >
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Image */}
        <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-[#F0F0F0] sm:h-[84px] sm:w-[84px]">
          {item.image && !imageError ? (
            <img
              src={getMenuImageUrl(item.image)}
              alt={item.name}
              onError={() => setImageError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#AAAAAA]">
              <Utensils size={26} />
            </div>
          )}
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-semibold text-[#222222] sm:text-lg">
              {item.name}
            </h3>

            <span
              title={item.isVeg ? "Vegetarian" : "Non-vegetarian"}
              className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[3px] border ${
                item.isVeg ? "border-[#479A59]" : "border-[#D45B5B]"
              }`}
            >
              <span
                className={`h-[7px] w-[7px] rounded-full ${
                  item.isVeg ? "bg-[#479A59]" : "bg-[#D45B5B]"
                }`}
              />
            </span>
          </div>

          <p className="mt-1 truncate text-sm text-[#888888]">
            {item.description || categoryName}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[#333333]">
              ₹{item.price.toLocaleString("en-IN")}
            </span>

            <span className="text-[#CCCCCC]">•</span>

            <span className="text-sm text-[#888888]">{categoryName}</span>
          </div>
        </div>

        {/* Desktop Actions */}
        {!sorting && (
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => onEdit?.(item)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E5E5] text-[#666666] transition hover:bg-[#F5F5F5] hover:text-[#171717]"
              title="Edit item"
            >
              <Pencil size={17} />
            </button>

            <button
              type="button"
              onClick={() => onDelete?.(item)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F0DEDE] text-[#C45B5B] transition hover:bg-red-50"
              title="Delete item"
            >
              <Trash2 size={17} />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      {!sorting && (
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#EEEEEE] pt-3">
          <button
            type="button"
            onClick={() => onToggleAvailability?.(item)}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition ${
              item.isAvailable
                ? "bg-[#EFF8F0] text-[#448651] hover:bg-[#E3F3E6]"
                : "bg-[#F3F3F3] text-[#777777] hover:bg-[#EAEAEA]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                item.isAvailable ? "bg-[#58A568]" : "bg-[#AAAAAA]"
              }`}
            />

            {item.isAvailable ? "Available" : "Unavailable"}
          </button>

          <div className="flex items-center gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => onEdit?.(item)}
              className="flex h-10 items-center gap-2 rounded-lg border border-[#E5E5E5] px-3 text-sm font-semibold text-[#555555] transition hover:bg-[#F5F5F5]"
            >
              <Pencil size={16} />
              Edit
            </button>

            <button
              type="button"
              onClick={() => onDelete?.(item)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#F0DEDE] text-[#C45B5B] transition hover:bg-red-50"
              title="Delete item"
            >
              <Trash2 size={17} />
            </button>
          </div>

          <span className="hidden text-sm text-[#999999] sm:block">
            {item.isVeg ? "Vegetarian" : "Non-vegetarian"}
          </span>
        </div>
      )}
    </div>
  );
}
