"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  LoaderCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

import { getCategories } from "@/modules/menu/services/category.service";

import { getMenuItems } from "@/modules/menu/services/menuItem.service";

import type { Category } from "@/modules/menu/types/category";
import type { MenuItem } from "@/modules/menu/types/menuItem";

import {
  createWaiterOrder,
  type WaiterOrder,
} from "@/modules/operations/waiter/services/order.service";

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  specialInstructions: string;
}

interface Props {
  tenantSlug: string;
  token: string;
  tableName: string;
  tableCode: string;
  sessionId: string;
  onClose: () => void;
  onOrderCreated: (order: WaiterOrder) => void;
}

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

function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

export default function WaiterOrderBuilder({
  tenantSlug,
  token,
  tableName,
  tableCode,
  sessionId,
  onClose,
  onOrderCreated,
}: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerNote, setCustomerNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState<WaiterOrder | null>(null);

  useEffect(() => {
    loadMenu();
  }, [tenantSlug, token]);

  async function loadMenu() {
    try {
      setLoading(true);
      setError("");

      const [categoryResponse, menuResponse] = await Promise.all([
        getCategories(tenantSlug, token),
        getMenuItems(tenantSlug, token),
      ]);

      setCategories(
        categoryResponse.data.filter((category) => category.isActive),
      );

      setMenuItems(menuResponse.data.filter((item) => item.isAvailable));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to load menu");
    } finally {
      setLoading(false);
    }
  }

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.categoryId === selectedCategory;

      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [menuItems, selectedCategory, search]);

  const subtotal = cart.reduce(
    (total, item) => total + item.menuItem.price * item.quantity,
    0,
  );

  const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);

  function addToCart(menuItem: MenuItem) {
    setCart((current) => {
      const existing = current.find(
        (item) => item.menuItem._id === menuItem._id,
      );

      if (existing) {
        return current.map((item) =>
          item.menuItem._id === menuItem._id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [
        ...current,
        {
          menuItem,
          quantity: 1,
          specialInstructions: "",
        },
      ];
    });
  }

  function updateQuantity(menuItemId: string, change: number) {
    setCart((current) =>
      current
        .map((item) =>
          item.menuItem._id === menuItemId
            ? { ...item, quantity: item.quantity + change }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function updateInstructions(menuItemId: string, value: string) {
    setCart((current) =>
      current.map((item) =>
        item.menuItem._id === menuItemId
          ? { ...item, specialInstructions: value }
          : item,
      ),
    );
  }

  async function handleSubmitOrder() {
    if (!cart.length || submitting) return;

    try {
      setSubmitting(true);
      setError("");

      const response = await createWaiterOrder(
        tenantSlug,
        {
          sessionId,
          items: cart.map((item) => ({
            menuItemId: item.menuItem._id,
            quantity: item.quantity,
            ...(item.specialInstructions.trim()
              ? {
                  specialInstructions: item.specialInstructions.trim(),
                }
              : {}),
          })),
          ...(customerNote.trim() ? { customerNote: customerNote.trim() } : {}),
        },
        token,
      );

      setSuccessOrder(response.data);
      setCart([]);
      setCustomerNote("");

      onOrderCreated(response.data);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to place order",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#F7F7F7]">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-[#EAEAEA] bg-white px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E5] text-[#555555] hover:bg-[#F5F5F5]"
            aria-label="Back to tables"
          >
            <ArrowLeft size={17} />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-[#171717]">
              New order
            </h1>
            <p className="mt-0.5 text-[11px] text-[#888888]">
              {tableName} · {tableCode}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-[#F5F5F5] px-3 py-2">
          <ShoppingBag size={15} className="text-[#555555]" />
          <span className="text-xs font-semibold text-[#222222]">
            {totalQuantity}
          </span>
        </div>
      </header>

      {successOrder && (
        <div className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 sm:mx-6">
          <div className="flex items-center gap-2">
            <Check size={17} className="text-green-700" />
            <div>
              <p className="text-sm font-semibold text-green-800">
                Order #{successOrder.orderNumber} placed
              </p>
              <p className="text-xs text-green-700">
                The order has been sent successfully.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSuccessOrder(null)}
            className="text-green-700"
            aria-label="Dismiss success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 sm:mx-6">
          <p className="text-xs text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            className="text-red-700"
            aria-label="Dismiss error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Main content */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_380px] lg:overflow-hidden">
        {/* Menu */}
        <main className="min-w-0 p-4 sm:p-6 lg:overflow-y-auto">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-[#171717]">Menu</h2>
            <p className="mt-1 text-xs text-[#888888]">
              Select items to add them to this order.
            </p>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999999]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search menu items..."
              className="h-11 w-full rounded-xl border border-[#E5E5E5] bg-white pl-10 pr-4 text-sm text-[#222222] outline-none focus:border-[#BBBBBB]"
            />
          </div>

          {/* Categories */}
          <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                selectedCategory === "all"
                  ? "bg-[#171717] text-white"
                  : "border border-[#E5E5E5] bg-white text-[#666666]"
              }`}
            >
              All items
            </button>

            {categories.map((category) => (
              <button
                key={category._id}
                type="button"
                onClick={() => setSelectedCategory(category._id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                  selectedCategory === category._id
                    ? "bg-[#171717] text-white"
                    : "border border-[#E5E5E5] bg-white text-[#666666]"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Menu items */}
          {loading ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="h-32 animate-pulse rounded-xl bg-white"
                />
              ))}
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDDDDD] bg-white px-5 py-12 text-center">
              <p className="text-sm font-medium text-[#555555]">
                No menu items found
              </p>
              <p className="mt-1 text-xs text-[#999999]">
                Try another category or search.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {visibleItems.map((item) => {
                const cartItem = cart.find(
                  (entry) => entry.menuItem._id === item._id,
                );

                const imageUrl = getMenuImageUrl(item.image);

                return (
                  <article
                    key={item._id}
                    className="flex min-h-[116px] gap-3 rounded-xl border border-[#EAEAEA] bg-white p-3"
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={item.name}
                        className="h-24 w-24 shrink-0 rounded-lg bg-[#F5F5F5] object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-[#F3F3F3] text-[10px] text-[#AAAAAA]">
                        No image
                      </div>
                    )}

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`h-3.5 w-3.5 shrink-0 rounded-sm border flex items-center justify-center ${
                            item.isVeg ? "border-green-600" : "border-red-600"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              item.isVeg ? "bg-green-600" : "bg-red-600"
                            }`}
                          />
                        </span>

                        <h3 className="truncate text-sm font-medium text-[#222222]">
                          {item.name}
                        </h3>
                      </div>

                      {item.description && (
                        <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-[#999999]">
                          {item.description}
                        </p>
                      )}

                      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                        <span className="text-sm font-semibold text-[#222222]">
                          {formatPrice(item.price)}
                        </span>

                        {cartItem ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item._id, -1)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5]"
                              aria-label={`Remove one ${item.name}`}
                            >
                              <Minus size={13} />
                            </button>
                            <span className="min-w-4 text-center text-xs font-semibold">
                              {cartItem.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => addToCart(item)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#171717] text-white"
                              aria-label={`Add one ${item.name}`}
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            className="flex h-8 items-center gap-1.5 rounded-lg bg-[#171717] px-3 text-xs font-medium text-white hover:bg-[#333333]"
                          >
                            <Plus size={13} />
                            Add
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>

        {/* Cart */}
        <aside className="border-t border-[#EAEAEA] bg-white p-4 sm:p-6 lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#171717]">
                Current order
              </h2>
              <p className="mt-1 text-xs text-[#999999]">
                {totalQuantity} item{totalQuantity === 1 ? "" : "s"}
              </p>
            </div>

            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs font-medium text-[#999999] hover:text-red-600"
              >
                Clear all
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E2E2E2] px-4 py-10 text-center">
              <ShoppingBag size={24} className="mx-auto text-[#BBBBBB]" />
              <p className="mt-3 text-sm font-medium text-[#555555]">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-[#999999]">
                Add menu items to start an order.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.menuItem._id}
                  className="border-b border-[#EEEEEE] pb-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#222222]">
                        {item.menuItem.name}
                      </p>
                      <p className="mt-1 text-xs text-[#999999]">
                        {formatPrice(item.menuItem.price)} each
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-[#222222]">
                      {formatPrice(item.menuItem.price * item.quantity)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.menuItem._id, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5]"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>

                      <span className="text-sm font-medium">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => addToCart(item.menuItem)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5]"
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setCart((current) =>
                          current.filter(
                            (entry) => entry.menuItem._id !== item.menuItem._id,
                          ),
                        )
                      }
                      className="text-xs text-[#AAAAAA] hover:text-red-600"
                    >
                      Remove
                    </button>
                  </div>

                  <input
                    value={item.specialInstructions}
                    onChange={(event) =>
                      updateInstructions(item.menuItem._id, event.target.value)
                    }
                    placeholder="Special instructions..."
                    className="mt-3 h-9 w-full rounded-lg border border-[#EAEAEA] px-3 text-xs outline-none focus:border-[#BBBBBB]"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Kitchen note */}
          <div className="mt-5">
            <label className="text-xs font-medium text-[#555555]">
              Order note
            </label>
            <textarea
              value={customerNote}
              onChange={(event) => setCustomerNote(event.target.value)}
              rows={2}
              placeholder="Any additional instructions..."
              className="mt-2 w-full resize-none rounded-lg border border-[#E5E5E5] p-3 text-xs outline-none focus:border-[#BBBBBB]"
            />
          </div>

          {/* Total and submit */}
          <div className="mt-5 border-t border-[#EAEAEA] pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#777777]">Subtotal</span>
              <span className="text-lg font-semibold text-[#171717]">
                {formatPrice(subtotal)}
              </span>
            </div>

            <p className="mt-2 text-[10px] leading-4 text-[#AAAAAA]">
              Final prices and totals are calculated by the server.
            </p>

            <button
              type="button"
              onClick={handleSubmitOrder}
              disabled={!cart.length || submitting || loading}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#171717] text-sm font-medium text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:bg-[#BBBBBB]"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Placing order...
                </>
              ) : (
                <>
                  <ShoppingBag size={16} />
                  Place order · {formatPrice(subtotal)}
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
