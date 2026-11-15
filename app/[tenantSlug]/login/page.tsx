"use client";

import { FormEvent, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, Mail, Utensils } from "lucide-react";

import { login } from "@/lib/auth/auth.service";
import { setToken } from "@/lib/auth/token";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const params = useParams<{ tenantSlug: string }>();

  const { setAuthenticatedSession } = useAuth();

  const tenantSlug = params.tenantSlug;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await login(tenantSlug, {
        email,
        password,
      });

      const { token, staff, tenant } = response.data;

      setToken(token);

      setAuthenticatedSession({
        token,

        user: {
          id: staff.id,
          name: staff.name,
          email: staff.email,
          role: staff.role,
        },

        tenant: {
          id: tenant.id,
          name: tenant.name,
        },
      });

      router.push(`/${tenantSlug}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F7F5] text-[#171717]">
      <div className="flex min-h-screen">
        {/* Branding panel */}
        <section className="relative hidden overflow-hidden bg-[#111111] lg:flex lg:w-[46%]">
          {/* Decorative circles */}
          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full border border-white/[0.06]" />
          <div className="absolute -bottom-40 -right-40 h-[520px] w-[520px] rounded-full border border-white/[0.06]" />

          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#111111]">
                <Utensils size={19} strokeWidth={1.8} />
              </div>

              <div>
                <p className="text-sm font-semibold tracking-tight text-white">
                  FoodApp
                </p>

                <p className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                  Restaurant Platform
                </p>
              </div>
            </div>

            {/* Main message */}
            <div className="max-w-md">
              <div className="mb-6 inline-flex items-center rounded-full border border-white/[0.09] bg-white/[0.04] px-3 py-1.5">
                <span className="mr-2 h-1.5 w-1.5 rounded-full bg-[#E76F3C]" />

                <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-white/55">
                  Restaurant workspace
                </span>
              </div>

              <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-white xl:text-5xl">
                Everything your
                <br />
                restaurant needs.
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-6 text-white/45">
                Manage your menu, tables, orders, staff and daily operations
                from one workspace.
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/[0.08] pt-5">
              <p className="text-[10px] text-white/30">
                Restaurant management system
              </p>

              <p className="text-[10px] text-white/30">
                © {new Date().getFullYear()} FoodApp
              </p>
            </div>
          </div>
        </section>

        {/* Login section */}
        <section className="flex min-h-screen flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[430px]">
            {/* Mobile logo */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                <Utensils size={19} strokeWidth={1.8} />
              </div>

              <div>
                <p className="text-sm font-semibold tracking-tight">FoodApp</p>

                <p className="text-[10px] uppercase tracking-[0.18em] text-[#999999]">
                  Restaurant Platform
                </p>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#E7E7E3] bg-white shadow-sm">
                <LockKeyhole
                  size={18}
                  strokeWidth={1.8}
                  className="text-[#555555]"
                />
              </div>

              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#171717]">
                Welcome back
              </h2>

              <p className="mt-2 text-sm leading-5 text-[#888888]">
                Sign in to manage your restaurant workspace.
              </p>
            </div>

            {/* Restaurant identity */}
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-[#E8E8E4] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#111111] text-white">
                <Utensils size={15} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#AAAAAA]">
                  Restaurant
                </p>

                <p className="mt-0.5 truncate text-sm font-medium text-[#222222]">
                  {tenantSlug}
                </p>
              </div>

              <div className="ml-auto h-2 w-2 rounded-full bg-[#55A66B]" />
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#E5E5E1] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)] sm:p-6"
            >
              <div className="space-y-5">
                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-xs font-medium text-[#333333]"
                  >
                    Email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={16}
                      strokeWidth={1.8}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AAAAAA]"
                    />

                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@restaurant.com"
                      autoComplete="email"
                      required
                      className="h-11 w-full rounded-xl border border-[#E1E1DD] bg-[#FCFCFB] pl-10 pr-3 text-sm text-[#171717] outline-none transition placeholder:text-[#B5B5B2] focus:border-[#222222] focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="block text-xs font-medium text-[#333333]"
                    >
                      Password
                    </label>

                    <button
                      type="button"
                      className="text-[11px] font-medium text-[#999999] transition hover:text-[#333333]"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      strokeWidth={1.8}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AAAAAA]"
                    />

                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      className="h-11 w-full rounded-xl border border-[#E1E1DD] bg-[#FCFCFB] pl-10 pr-3 text-sm text-[#171717] outline-none transition placeholder:text-[#B5B5B2] focus:border-[#222222] focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                    />
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="rounded-xl border border-[#F0D8D2] bg-[#FFF8F6] px-3.5 py-3">
                    <p className="text-xs leading-5 text-[#B64D35]">{error}</p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 text-sm font-medium text-white shadow-sm transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in to workspace
                      <ArrowRight
                        size={16}
                        strokeWidth={1.8}
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </button>
              </div>
            </form>

            <p className="mt-6 text-center text-[11px] leading-5 text-[#A0A09C]">
              Authorized restaurant staff only.
              <br />
              Contact your restaurant administrator if you need access.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
