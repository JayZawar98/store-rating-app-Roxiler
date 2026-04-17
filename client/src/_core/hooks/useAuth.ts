import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";

type User = {
  id: number;
  email: string;
  name: string | null;
  role: "admin" | "user" | "store_owner";
  address?: string | null;
};

type AuthState = {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
};

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
    isAuthenticated: false,
  });

  const fetchMe = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const user = await api.auth.me();
      setState({ user: user ?? null, loading: false, error: null, isAuthenticated: !!user });
    } catch (err: any) {
      setState({ user: null, loading: false, error: err.message, isAuthenticated: false });
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } finally {
      setState({ user: null, loading: false, error: null, isAuthenticated: false });
      // Forcefully unmount the React SPA tree and wipe the browser DOM cache memory
      // to completely prevent the user from navigating "back" into cached protected pages.
      window.location.href = '/login';
    }
  }, []);

  return {
    ...state,
    refresh: fetchMe,
    logout,
  };
}
