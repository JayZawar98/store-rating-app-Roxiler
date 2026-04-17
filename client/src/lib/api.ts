/**
 * api.ts — thin REST client replacing tRPC.
 * All requests go to the FastAPI backend on /api/*.
 * Credentials (cookies) are included automatically.
 */

const BASE = "";

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Request failed");
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  // ── Auth ─────────────────────────────────────────────────────────────────
  auth: {
    me: () => request<any>("GET", "/api/auth/me"),
    login: (email: string, password: string) =>
      request<any>("POST", "/api/auth/login", { email, password }),
    register: (data: { name: string; email: string; address: string; password: string }) =>
      request<any>("POST", "/api/auth/register", data),
    logout: () => request<any>("POST", "/api/auth/logout"),
  },

  // ── Admin ─────────────────────────────────────────────────────────────────
  admin: {
    getDashboardStats: () => request<any>("GET", "/api/admin/dashboard-stats"),

    listUsers: (filters?: Record<string, string>, sortBy?: string, sortOrder?: string) => {
      const params = new URLSearchParams();
      if (filters?.name) params.set("name", filters.name);
      if (filters?.email) params.set("email", filters.email);
      if (filters?.address) params.set("address", filters.address);
      if (filters?.role) params.set("role", filters.role);
      if (sortBy) params.set("sortBy", sortBy);
      if (sortOrder) params.set("sortOrder", sortOrder);
      return request<any>("GET", `/api/admin/users?${params}`);
    },

    getUserDetail: (userId: number) => request<any>("GET", `/api/admin/users/${userId}`),

    addUser: (data: { name: string; email: string; address: string; password: string; role: string }) =>
      request<any>("POST", "/api/admin/users", data),

    listStores: (filters?: Record<string, string>, sortBy?: string, sortOrder?: string) => {
      const params = new URLSearchParams();
      if (filters?.name) params.set("name", filters.name);
      if (filters?.email) params.set("email", filters.email);
      if (filters?.address) params.set("address", filters.address);
      if (sortBy) params.set("sortBy", sortBy);
      if (sortOrder) params.set("sortOrder", sortOrder);
      return request<any>("GET", `/api/admin/stores?${params}`);
    },

    addStore: (data: { name: string; email: string; address: string }) =>
      request<any>("POST", "/api/admin/stores", data),

    changePassword: (data: { currentPassword: string; newPassword: string }) =>
      request<any>("PUT", "/api/admin/change-password", data),
  },

  // ── Normal User ────────────────────────────────────────────────────────────
  user: {
    listStores: (search?: string) => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      return request<any>("GET", `/api/user/stores?${params}`);
    },

    submitRating: (storeId: number, ratingValue: number) =>
      request<any>("POST", "/api/user/ratings", { storeId, ratingValue }),

    changePassword: (data: { currentPassword: string; newPassword: string }) =>
      request<any>("PUT", "/api/user/change-password", data),
  },

  // ── Store Owner ────────────────────────────────────────────────────────────
  storeOwner: {
    getDashboard: () => request<any>("GET", "/api/store-owner/dashboard"),

    changePassword: (data: { currentPassword: string; newPassword: string }) =>
      request<any>("PUT", "/api/store-owner/change-password", data),
  },
};
