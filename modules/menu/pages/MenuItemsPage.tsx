"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Edit2,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  Utensils,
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
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
)
  .replace(/\/+$/, "")
  .replace(/\/api\/v1$/, "");

function getMenuImageUrl(image?: string) {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_URL}/${image.replace(/^\/+/, "")}`;
}

export default function MenuItemsPage() {
  const params = useParams<{ tenantSlug: string }>();
  const tenantSlug = params.tenantSlug;

  const { session } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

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

  useEffect(() => {
    loadMenu();
  }, [tenantSlug, session?.token]);

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategoryId === "all" || item.categoryId === selectedCategoryId;

      const matchesSearch =
        !normalizedSearch ||
        item.name.toLowerCase().includes(normalizedSearch) ||
        item.description?.toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [menuItems, selectedCategoryId, search]);

  function handleAddItem() {
    setEditingItem(null);
    setFormOpen(true);
  }

  function handleEdit(item: MenuItem) {
    setEditingItem(item);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;

    setFormOpen(false);
    setEditingItem(null);
  }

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

  async function handleToggleAvailability(item: MenuItem) {
    if (!session?.token) return;

    try {
      setError("");

      const formData = new FormData();

      formData.append("isAvailable", String(!item.isAvailable));

      const response = await updateMenuItem(
        tenantSlug,
        item._id,
        formData,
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

  const selectedCategory =
    selectedCategoryId === "all"
      ? null
      : categories.find((category) => category._id === selectedCategoryId);

  return (
    <div className="flex min-h-0 flex-col">
      {/* Header */}
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">
            Menu Items
          </h1>

          <p className="mt-1 text-sm text-[#777777]">
            Manage dishes, prices, availability and categories.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddItem}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-[#111111] px-3.5 text-xs font-medium text-white transition hover:bg-[#242424]"
        >
          <Plus size={15} strokeWidth={2} />
          Add Item
        </button>
      </div>

      {/* Search */}
      <div className="mb-5">
        <div className="relative max-w-md">
          <Search
            size={16}
            strokeWidth={1.8}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999999]"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search menu items..."
            className="h-10 w-full rounded-lg border border-[#E5E5E5] bg-white pl-9 pr-3 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#CFCFCF]"
          />
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-[#F0D0D0] bg-[#FFF7F7] px-4 py-3 text-sm text-[#B33A3A]">
          {error}
        </div>
      )}

      {/* Main */}
      <div className="flex min-h-[560px] overflow-hidden rounded-xl border border-[#E8E8E8] bg-white">
        {/* Categories */}
        <aside className="w-[220px] shrink-0 border-r border-[#EAEAEA] bg-[#FCFCFC]">
          <div className="border-b border-[#EAEAEA] px-4 py-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999999]">
              Categories
            </p>
          </div>

          <div className="max-h-[520px] overflow-y-auto p-2">
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              className={[
                "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-medium transition",
                selectedCategoryId === "all"
                  ? "bg-[#111111] text-white"
                  : "text-[#555555] hover:bg-[#F1F1F1]",
              ].join(" ")}
            >
              <span>All Items</span>

              <span
                className={
                  selectedCategoryId === "all"
                    ? "text-[10px] text-white/60"
                    : "text-[10px] text-[#999999]"
                }
              >
                {menuItems.length}
              </span>
            </button>

            <div className="my-2 h-px bg-[#EEEEEE]" />

            {categories.map((category) => {
              const count = menuItems.filter(
                (item) => item.categoryId === category._id,
              ).length;

              const active = selectedCategoryId === category._id;

              return (
                <button
                  key={category._id}
                  type="button"
                  onClick={() => setSelectedCategoryId(category._id)}
                  className={[
                    "mb-1 flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-medium transition",
                    active
                      ? "bg-[#F0F0F0] text-[#111111]"
                      : "text-[#666666] hover:bg-[#F1F1F1] hover:text-[#222222]",
                  ].join(" ")}
                >
                  <span className="truncate">{category.name}</span>

                  <span className="ml-2 shrink-0 text-[10px] text-[#999999]">
                    {count}
                  </span>
                </button>
              );
            })}

            {categories.length === 0 && !loading && (
              <div className="px-3 py-6 text-center">
                <p className="text-xs text-[#999999]">No categories yet.</p>
              </div>
            )}
          </div>
        </aside>

        {/* Items */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-[#EAEAEA] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-[#222222]">
                {selectedCategory?.name ?? "All Items"}
              </h2>

              <p className="mt-0.5 text-[11px] text-[#999999]">
                {filteredItems.length}{" "}
                {filteredItems.length === 1 ? "item" : "items"}
              </p>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex min-h-[420px] items-center justify-center">
                <p className="text-sm text-[#999999]">Loading menu...</p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F3F3F3] text-[#888888]">
                  <Utensils size={18} strokeWidth={1.7} />
                </div>

                <p className="text-sm font-medium text-[#333333]">
                  {search ? "No matching items" : "No menu items yet"}
                </p>

                <p className="mt-1 max-w-xs text-xs text-[#999999]">
                  {search
                    ? "Try changing your search."
                    : "Add your first menu item to this category."}
                </p>

                {!search && (
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3 py-2 text-xs font-medium text-white"
                  >
                    <Plus size={14} />
                    Add Item
                  </button>
                )}
              </div>
            ) : (
              <div>
                {filteredItems.map((item) => (
                  <div
                    key={item._id}
                    className="grid grid-cols-[1fr_100px_120px_44px] items-center gap-4 border-b border-[#F0F0F0] px-5 py-4 last:border-b-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F4F4F4]">
                        {item.image ? (
                          <img
                            src={getMenuImageUrl(item.image)}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Utensils
                            size={15}
                            className="text-[#AAAAAA]"
                            strokeWidth={1.7}
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium text-[#222222]">
                            {item.name}
                          </p>

                          <span
                            className={[
                              "h-3.5 w-3.5 shrink-0 rounded-[3px] border-[1.5px]",
                              item.isVeg
                                ? "border-[#3E9950]"
                                : "border-[#C64B4B]",
                            ].join(" ")}
                          >
                            <span
                              className={[
                                "mx-auto mt-[3px] block h-1 w-1 rounded-full",
                                item.isVeg ? "bg-[#3E9950]" : "bg-[#C64B4B]",
                              ].join(" ")}
                            />
                          </span>
                        </div>

                        {item.description && (
                          <p className="mt-0.5 truncate text-xs text-[#999999]">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <p className="text-sm font-medium text-[#333333]">
                      ₹{item.price.toLocaleString("en-IN")}
                    </p>

                    <div>
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(item)}
                        className={[
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium",
                          item.isAvailable
                            ? "bg-[#EDF8EF] text-[#3D8749]"
                            : "bg-[#F2F2F2] text-[#888888]",
                        ].join(" ")}
                      >
                        <span
                          className={[
                            "h-1.5 w-1.5 rounded-full",
                            item.isAvailable ? "bg-[#55A963]" : "bg-[#AAAAAA]",
                          ].join(" ")}
                        />

                        {item.isAvailable ? "Available" : "Unavailable"}
                      </button>
                    </div>

                    <div className="flex justify-end">
                      <details className="group relative">
                        <summary className="flex h-8 w-8 cursor-pointer list-none items-center justify-center rounded-md text-[#999999] transition hover:bg-[#F5F5F5] hover:text-[#333333]">
                          <MoreHorizontal size={16} strokeWidth={1.8} />
                        </summary>

                        <div className="absolute right-0 top-9 z-20 w-32 rounded-lg border border-[#E5E5E5] bg-white p-1 shadow-lg">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#444444] hover:bg-[#F5F5F5]"
                          >
                            <Edit2 size={13} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#D94A4A] hover:bg-[#FFF3F3]"
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
                      </details>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Add / Edit Modal */}
      {formOpen && (
        <MenuItemForm
          item={editingItem}
          categories={categories}
          loading={saving}
          onSubmit={handleSaveItem}
          onCancel={closeForm}
        />
      )}
    </div>
  );
}
