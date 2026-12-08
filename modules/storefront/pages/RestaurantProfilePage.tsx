"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Store, Phone, MapPin, Share2, Clock, Save } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { getToken } from "@/lib/auth/token";
import {
  getRestaurantProfile,
  updateRestaurantProfile,
} from "../services/restaurantProfile.service";

import type {
  RestaurantProfile,
  UpdateRestaurantProfilePayload,
} from "../types/restaurantProfile";

const inputClass =
  "w-full rounded-lg border border-[#E7E7E7] bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[#A3A3A3] focus:border-[#E76F3C] disabled:bg-[#F7F7F7] disabled:text-[#999999]";

const labelClass = "mb-1.5 block text-xs font-medium text-[#555555]";

const defaultProfile: RestaurantProfile = {
  description: "",
  photos: [],
  contact: {
    phone: "",
    email: "",
    whatsapp: "",
  },
  location: {
    address: "",
    googleMapsUrl: "",
  },
  socialLinks: {
    instagram: "",
    facebook: "",
    youtube: "",
    website: "",
  },
  openingHours: {
    monday: { open: "09:00", close: "22:00", isClosed: false },
    tuesday: { open: "09:00", close: "22:00", isClosed: false },
    wednesday: { open: "09:00", close: "22:00", isClosed: false },
    thursday: { open: "09:00", close: "22:00", isClosed: false },
    friday: { open: "09:00", close: "22:00", isClosed: false },
    saturday: { open: "09:00", close: "22:00", isClosed: false },
    sunday: { open: "09:00", close: "22:00", isClosed: false },
  },
};

const days = [
  { label: "Monday", key: "monday" },
  { label: "Tuesday", key: "tuesday" },
  { label: "Wednesday", key: "wednesday" },
  { label: "Thursday", key: "thursday" },
  { label: "Friday", key: "friday" },
  { label: "Saturday", key: "saturday" },
  { label: "Sunday", key: "sunday" },
] as const;

function Section({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#EAEAEA] bg-white">
      <div className="flex items-start gap-3 border-b border-[#EEEEEE] px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F7F7F7]">
          <Icon size={17} className="text-[#555555]" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[#171717]">{title}</h2>
          <p className="mt-1 text-xs text-[#888888]">{description}</p>
        </div>
      </div>
      <div className="grid gap-4 p-5">{children}</div>
    </section>
  );
}

export default function RestaurantProfilePage() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();
  const { session } = useAuth();

  const [profile, setProfile] = useState<RestaurantProfile>(defaultProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const token = getToken();

      if (!token || !tenantSlug) {
        setError("Authentication or restaurant information is missing.");
        setIsLoading(false);
        return;
      }

      try {
        setError("");
        const response = await getRestaurantProfile(tenantSlug, token);
        setProfile(response.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load restaurant profile.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [tenantSlug]);

  const handleSave = async () => {
    const token = getToken();

    if (!token || !tenantSlug) {
      setError("Authentication or restaurant information is missing.");
      return;
    }

    const payload: UpdateRestaurantProfilePayload = {
      description: profile.description,
      contact: profile.contact,
      location: profile.location,
      socialLinks: profile.socialLinks,
      openingHours: profile.openingHours,
    };

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      const response = await updateRestaurantProfile(
        tenantSlug,
        payload,
        token,
      );

      setProfile(response.data);
      setSuccess("Restaurant profile saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const updateContact = (
    field: keyof RestaurantProfile["contact"],
    value: string,
  ) => {
    setProfile((prev) => ({
      ...prev,
      contact: { ...prev.contact, [field]: value },
    }));
  };

  const updateLocation = (
    field: keyof RestaurantProfile["location"],
    value: string,
  ) => {
    setProfile((prev) => ({
      ...prev,
      location: { ...prev.location, [field]: value },
    }));
  };

  const updateSocialLink = (
    field: keyof RestaurantProfile["socialLinks"],
    value: string,
  ) => {
    setProfile((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [field]: value },
    }));
  };

  const saveButton = (
    <button
      type="button"
      onClick={handleSave}
      disabled={isSaving || isLoading}
      className="flex items-center justify-center gap-2 rounded-lg bg-[#111111] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Save size={15} />
      {isSaving ? "Saving..." : "Save Changes"}
    </button>
  );

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1050px] py-16 text-center text-sm text-[#888888]">
        Loading restaurant profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1050px] space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111111]">
            Restaurant Profile
          </h1>
          <p className="mt-1 text-sm text-[#888888]">
            Manage the information customers see on your QR menu.
          </p>
        </div>
        {saveButton}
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

      <Section
        title="Basic Information"
        description="Introduce your restaurant to your customers."
        icon={Store}
      >
        <div>
          <label className={labelClass}>Restaurant Name</label>
          <input
            className={inputClass}
            value={session?.tenant?.name ?? ""}
            disabled
          />
          <p className="mt-1 text-xs text-[#999999]">
            Restaurant name is managed through your tenant settings.
          </p>
        </div>

        <div>
          <label className={labelClass}>Description</label>
          <textarea
            className={inputClass}
            rows={4}
            placeholder="Tell customers about your restaurant..."
            value={profile.description}
            onChange={(e) =>
              setProfile((prev) => ({
                ...prev,
                description: e.target.value,
              }))
            }
          />
        </div>
      </Section>

      <Section
        title="Contact Details"
        description="How customers can get in touch with you."
        icon={Phone}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Phone Number</label>
            <input
              className={inputClass}
              placeholder="+91 98765 43210"
              value={profile.contact.phone}
              onChange={(e) => updateContact("phone", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>WhatsApp Number</label>
            <input
              className={inputClass}
              placeholder="+91 98765 43210"
              value={profile.contact.whatsapp}
              onChange={(e) => updateContact("whatsapp", e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Email Address</label>
          <input
            className={inputClass}
            type="email"
            placeholder="hello@restaurant.com"
            value={profile.contact.email}
            onChange={(e) => updateContact("email", e.target.value)}
          />
        </div>
      </Section>

      <Section
        title="Location"
        description="Help customers find your restaurant."
        icon={MapPin}
      >
        <div>
          <label className={labelClass}>Restaurant Address</label>
          <textarea
            className={inputClass}
            rows={3}
            placeholder="Enter complete restaurant address"
            value={profile.location.address}
            onChange={(e) => updateLocation("address", e.target.value)}
          />
        </div>

        <div>
          <label className={labelClass}>Google Maps URL</label>
          <input
            className={inputClass}
            placeholder="Paste Google Maps link"
            value={profile.location.googleMapsUrl}
            onChange={(e) => updateLocation("googleMapsUrl", e.target.value)}
          />
        </div>
      </Section>

      <Section
        title="Social Media"
        description="Connect your restaurant's social profiles."
        icon={Share2}
      >
        {(
          [
            ["instagram", "Instagram"],
            ["facebook", "Facebook"],
            ["youtube", "YouTube"],
            ["website", "Website"],
          ] as const
        ).map(([key, platform]) => (
          <div key={key}>
            <label className={labelClass}>{platform} URL</label>
            <input
              className={inputClass}
              placeholder={`Enter ${platform} URL`}
              value={profile.socialLinks[key]}
              onChange={(e) => updateSocialLink(key, e.target.value)}
            />
          </div>
        ))}
      </Section>

      <Section
        title="Opening Hours"
        description="Set your restaurant's weekly operating hours."
        icon={Clock}
      >
        {days.map((day) => {
          const hours = profile.openingHours[day.key];

          return (
            <div
              key={day.key}
              className="grid grid-cols-1 items-center gap-3 border-b border-[#F0F0F0] pb-3 last:border-0 sm:grid-cols-[1fr_110px_110px_auto]"
            >
              <span className="text-sm font-medium text-[#444444]">
                {day.label}
              </span>

              <input
                type="time"
                className={inputClass}
                value={hours.open}
                disabled={hours.isClosed}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    openingHours: {
                      ...prev.openingHours,
                      [day.key]: {
                        ...prev.openingHours[day.key],
                        open: e.target.value,
                      },
                    },
                  }))
                }
              />

              <input
                type="time"
                className={inputClass}
                value={hours.close}
                disabled={hours.isClosed}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    openingHours: {
                      ...prev.openingHours,
                      [day.key]: {
                        ...prev.openingHours[day.key],
                        close: e.target.value,
                      },
                    },
                  }))
                }
              />

              <label className="flex items-center gap-2 text-xs text-[#666666]">
                <input
                  type="checkbox"
                  checked={hours.isClosed}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      openingHours: {
                        ...prev.openingHours,
                        [day.key]: {
                          ...prev.openingHours[day.key],
                          isClosed: e.target.checked,
                        },
                      },
                    }))
                  }
                />
                Closed
              </label>
            </div>
          );
        })}
      </Section>

      <div className="flex justify-end pb-6">{saveButton}</div>
    </div>
  );
}
