"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { getCurrentStaff } from "@/lib/auth/auth.service";
import { hasPermission as checkPermission } from "@/lib/auth/permissions";
import type { Permission } from "@/config/permissions";
import type { AuthSession } from "@/types/auth";
import { getToken, removeToken } from "@/lib/auth/token";

interface AuthContextValue {
  session: AuthSession | null;
  loading: boolean;
  refreshSession: () => Promise<boolean>;
  setAuthenticatedSession: (session: AuthSession) => void;
  hasPermission: (permission: Permission) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  session?: AuthSession | null;
  tenantSlug: string;
}

export function AuthProvider({
  children,
  session = null,
  tenantSlug,
}: AuthProviderProps) {
  const [currentSession, setCurrentSession] = useState<AuthSession | null>(
    session,
  );

  const [loading, setLoading] = useState(true);

  async function refreshSession(): Promise<boolean> {
    const token = getToken();

    if (!token) {
      setCurrentSession(null);
      return false;
    }

    try {
      const response = await getCurrentStaff(tenantSlug, token);

      setCurrentSession({
        token,

        user: {
          id: response.data.staff.id,
          name: response.data.staff.name,
          email: response.data.staff.email,
          role: response.data.staff.role,
        },

        tenant: {
          id: response.data.tenant.id,
          name: response.data.tenant.name,
        },
      });

      return true;
    } catch {
      removeToken();
      setCurrentSession(null);

      return false;
    }
  }

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      try {
        await refreshSession();
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadSession();

    return () => {
      mounted = false;
    };
  }, [tenantSlug]);

  function setAuthenticatedSession(session: AuthSession) {
    setCurrentSession(session);
    setLoading(false);
  }

  function hasPermission(permission: Permission): boolean {
    if (!currentSession) {
      return false;
    }

    return checkPermission(currentSession.user.role, permission);
  }

  function logout() {
    removeToken();
    setCurrentSession(null);
  }

  return (
    <AuthContext.Provider
      value={{
        session: currentSession,
        loading,
        refreshSession,
        setAuthenticatedSession,
        hasPermission,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
