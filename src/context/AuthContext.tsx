"use client";
import type * as D from "@/lib/dashboard-types";
import { scheduleLoad } from "@/lib/client-events";

import { createContext, useContext, useEffect, useState } from "react";

type AuthUser = {
  role: "admin" | "teacher" | "student" | null;
  id?: string;
  name?: string;
  teacherId?: string;
  student?: D.Student;
};

interface AuthContextType {
  user: AuthUser | null;
  offlineBuilderId?: string;
  loading: boolean;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  refreshAuth: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [offlineBuilderId, setOfflineBuilderId] = useState<string>();
  const [loading, setLoading] = useState(true);

  const refreshAuth = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data);
      setOfflineBuilderId(undefined);
      try {
        if (data?.role !== "student" || data.id !== localStorage.getItem("builder:last")) {
          localStorage.removeItem("builder:last");
        }
      } catch { /* Storage may be unavailable. */ }
    } catch (e) {
      setUser(null);
      // A device-local world may be opened offline. Never restore an auth session
      // from storage, or use this hint to authorize a read or write on the server.
      try {
        if (!navigator.onLine) setOfflineBuilderId(localStorage.getItem("builder:last") || undefined);
      } catch { /* Storage may be unavailable. */ }
    }
    setLoading(false);
  };

  const logout = async () => {
    try { localStorage.removeItem("builder:last"); } catch {}
    setOfflineBuilderId(undefined);
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/login";
  };

  useEffect(() => {
    return scheduleLoad(refreshAuth);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshAuth, logout, offlineBuilderId }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
