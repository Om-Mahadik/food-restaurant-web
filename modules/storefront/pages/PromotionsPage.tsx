"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Plus,
  Tag,
  CalendarDays,
  Pencil,
  Trash2,
  ImagePlus,
  X,
  Power,
} from "lucide-react";

import { getToken } from "@/lib/auth/token";
import type {
  Promotion,
  PromotionPayload,
  DiscountType,
} from "../types/promotion";

import {
  getPromotions,
  createPromotion,
  updatePromotion,
  togglePromotionStatus,
  uploadPromotionBanner,
  deletePromotion,
} from "../services/promotion.service";

const inputClass =
  "w-full rounded-lg border border-[#E7E7E7] bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[#A3A3A3] focus:border-[#E76F3C]";

interface PromotionForm {
  title: string;
  description: string;
  discountType: DiscountType;
  discountValue: string;
  startDate: string;
  endDate: string;
}

const emptyForm: PromotionForm = {
  title: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  startDate: "",
  endDate: "",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toDateInput(value: string) {
  return new Date(value).toISOString().slice(0, 10);
}

export default function PromotionsPage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();

  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<PromotionForm>(emptyForm);
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadPromotions() {
    const token = getToken();

    if (!token || !tenantSlug) {
      setError("Authentication or restaurant information is missing.");
      setIsLoading(false);
      return;
    }

    try {
      setError("");
      const response = await getPromotions(tenantSlug, token);
      setPromotions(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load promotions.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadPromotions();
  }, [tenantSlug]);

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setBannerFile(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(promotion: Promotion) {
    setEditingId(promotion._id);
    setForm({
      title: promotion.title,
      description: promotion.description,
      discountType: promotion.discountType,
      discountValue: String(promotion.discountValue),
      startDate: toDateInput(promotion.startDate),
      endDate: toDateInput(promotion.endDate),
    });
    setBannerFile(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setBannerFile(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const token = getToken();

    if (!token || !tenantSlug) {
      setError("Authentication or restaurant information is missing.");
      return;
    }

    const payload: PromotionPayload = {
      title: form.title.trim(),
      description: form.description.trim(),
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      startDate: form.startDate,
      endDate: form.endDate,
    };

    if (payload.startDate > payload.endDate) {
      setError("End date must be after the start date.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      let promotionId = editingId;

      if (editingId) {
        await updatePromotion(tenantSlug, editingId, payload, token);
      } else {
        const response = await createPromotion(tenantSlug, payload, token);

        if (!response.data || Array.isArray(response.data)) {
          throw new Error("Promotion was created but its ID was not returned.");
        }

        promotionId = response.data._id;
      }

      if (bannerFile && promotionId) {
        const formData = new FormData();
        formData.append("banner", bannerFile);

        await uploadPromotionBanner(tenantSlug, promotionId, formData, token);
      }

      closeForm();
      setSuccess(
        editingId
          ? "Promotion updated successfully."
          : "Promotion created successfully.",
      );

      await loadPromotions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save promotion.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(promotionId: string) {
    if (!window.confirm("Are you sure you want to delete this promotion?")) {
      return;
    }

    const token = getToken();
    if (!token || !tenantSlug) return;

    try {
      setError("");
      setSuccess("");

      await deletePromotion(tenantSlug, promotionId, token);
      setSuccess("Promotion deleted successfully.");
      await loadPromotions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete promotion.",
      );
    }
  }

  async function handleToggleStatus(promotion: Promotion) {
    const token = getToken();
    if (!token || !tenantSlug) return;

    try {
      setError("");
      setSuccess("");

      await togglePromotionStatus(
        tenantSlug,
        promotion._id,
        !promotion.isActive,
        token,
      );

      setSuccess("Promotion status updated.");
      await loadPromotions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  }

  const activeCount = promotions.filter((item) => item.isActive).length;
  const inactiveCount = promotions.length - activeCount;

  return (
    <div className="mx-auto max-w-[1050px] space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111111]">
            Promotions
          </h1>
          <p className="mt-1 text-sm text-[#888888]">
            Create and manage offers displayed on your QR menu.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#111111] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#333333]"
        >
          <Plus size={16} />
          Create Promotion
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EAEAEA] bg-white p-4">
          <p className="text-xs text-[#888888]">Total Promotions</p>
          <p className="mt-2 text-2xl font-semibold">{promotions.length}</p>
        </div>

        <div className="rounded-xl border border-[#EAEAEA] bg-white p-4">
          <p className="text-xs text-[#888888]">Active Promotions</p>
          <p className="mt-2 text-2xl font-semibold">{activeCount}</p>
        </div>

        <div className="rounded-xl border border-[#EAEAEA] bg-white p-4">
          <p className="text-xs text-[#888888]">Inactive Promotions</p>
          <p className="mt-2 text-2xl font-semibold">{inactiveCount}</p>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white"
        >
          <div className="flex items-center justify-between border-b border-[#EEEEEE] px-5 py-4">
            <h2 className="text-sm font-semibold">
              {editingId ? "Edit Promotion" : "New Promotion"}
            </h2>

            <button type="button" onClick={closeForm} title="Close">
              <X size={18} className="text-[#888888]" />
            </button>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#555555]">
                Promotion Title
              </label>
              <input
                required
                maxLength={100}
                className={inputClass}
                placeholder="e.g. Weekend Special"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#555555]">
                Description
              </label>
              <textarea
                maxLength={500}
                className={inputClass}
                rows={3}
                placeholder="Describe your offer..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#555555]">
                Discount Type
              </label>
              <select
                className={inputClass}
                value={form.discountType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    discountType: e.target.value as DiscountType,
                  })
                }
              >
                <option value="percentage">Percentage</option>
                <option value="flat">Flat Amount</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#555555]">
                Discount Value
              </label>
              <input
                required
                type="number"
                min="0.01"
                max={form.discountType === "percentage" ? 100 : undefined}
                step="0.01"
                className={inputClass}
                placeholder="e.g. 20"
                value={form.discountValue}
                onChange={(e) =>
                  setForm({ ...form, discountValue: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#555555]">
                Start Date
              </label>
              <input
                required
                type="date"
                className={inputClass}
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#555555]">
                End Date
              </label>
              <input
                required
                type="date"
                min={form.startDate || undefined}
                className={inputClass}
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#555555]">
                Promotional Banner
              </label>

              <label className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#DADADA] py-8 text-xs text-[#999999] hover:border-[#E76F3C]">
                <ImagePlus size={22} />
                {bannerFile ? bannerFile.name : "Choose banner image"}

                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setBannerFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#EEEEEE] px-5 py-4">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg border border-[#E5E5E5] px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-[#111111] px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
            >
              {isSaving
                ? "Saving..."
                : editingId
                  ? "Update Promotion"
                  : "Save Promotion"}
            </button>
          </div>
        </form>
      )}

      <section className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        <div className="border-b border-[#EEEEEE] px-5 py-4">
          <h2 className="text-sm font-semibold">All Promotions</h2>
          <p className="mt-1 text-xs text-[#888888]">
            Manage your restaurant offers.
          </p>
        </div>

        <div className="divide-y divide-[#EEEEEE]">
          {isLoading ? (
            <p className="p-6 text-center text-sm text-[#888888]">
              Loading promotions...
            </p>
          ) : promotions.length === 0 ? (
            <div className="p-10 text-center">
              <Tag className="mx-auto text-[#BBBBBB]" size={28} />
              <p className="mt-3 text-sm font-medium text-[#333333]">
                No promotions yet
              </p>
              <p className="mt-1 text-xs text-[#888888]">
                Create your first offer to display it on your QR menu.
              </p>
            </div>
          ) : (
            promotions.map((promotion) => (
              <div
                key={promotion._id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  {promotion.banner ? (
                    <img
                      src={promotion.banner}
                      alt={promotion.title}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F7F7F7]">
                      <Tag size={18} className="text-[#555555]" />
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-semibold text-[#222222]">
                      {promotion.title}
                    </h3>

                    <p className="mt-1 text-xs text-[#888888]">
                      {promotion.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#888888]">
                      <span className="font-semibold text-[#E76F3C]">
                        {promotion.discountType === "percentage"
                          ? `${promotion.discountValue}% OFF`
                          : `₹${promotion.discountValue} OFF`}
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays size={13} />
                        {formatDate(promotion.startDate)} –{" "}
                        {formatDate(promotion.endDate)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                      promotion.isActive
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {promotion.isActive ? "Active" : "Inactive"}
                  </span>

                  <button
                    type="button"
                    title={promotion.isActive ? "Deactivate" : "Activate"}
                    onClick={() => handleToggleStatus(promotion)}
                    className="text-[#888888] hover:text-[#E76F3C]"
                  >
                    <Power size={15} />
                  </button>

                  <button
                    type="button"
                    title="Edit promotion"
                    onClick={() => openEditForm(promotion)}
                    className="text-[#888888] hover:text-black"
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    type="button"
                    title="Delete promotion"
                    onClick={() => handleDelete(promotion._id)}
                    className="text-[#AAAAAA] hover:text-red-500"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
