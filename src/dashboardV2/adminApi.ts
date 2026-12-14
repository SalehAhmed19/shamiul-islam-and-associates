import { axiosPublic, axiosSecure } from "@/utils/axiosInstance";
import type { Blog } from "@/Interfaces/blogsInterface";
import type { News } from "@/Interfaces/NewsInterface";
import type { AssociatesInterface } from "@/Interfaces/AccociatesInterface";
import type { ContactMessage } from "@/Interfaces/ContactInterface";

/*
 * Admin API layer (dashboard-v2).
 *
 * Paths are RELATIVE to axiosSecure/axiosPublic baseURL
 * (import.meta.env.VITE_baseURL), exactly like the existing slices:
 * old code calls axiosPublic.get("/blogs") for GET /api/blogs, so the
 * baseURL already ends with /api. Contract mapping:
 *   GET    /api/blogs/admin/all   -> GET    /blogs/admin/all
 *   GET    /api/blogs/admin/:id   -> GET    /blogs/admin/:id
 *   POST   /api/blogs             -> POST   /blogs
 *   PUT    /api/blogs/:id         -> PUT    /blogs/:id
 *   DELETE /api/blogs/:id         -> DELETE /blogs/:id
 *   (same shape for /news)
 *   GET    /api/contact           -> GET    /contact
 *   GET    /api/contact/unread-count, PATCH /api/contact/:id/read,
 *   DELETE /api/contact/:id
 *   POST   /api/stats/visitors/view, GET /api/stats/visitors
 *
 * Associates keep their EXISTING endpoints (create-associate /
 * update-associate/:id / delete-associate/:id) because the contract
 * says "associates CRUD existing". If the backend later adds REST
 * /associates POST/PUT/DELETE, change only the three lines below.
 *
 * Response unwrapping is defensive: existing endpoints return bare
 * arrays/objects, newer ones may wrap as { success, blogs: [...] },
 * { data: ... } or { message: {...} }. All shapes are accepted.
 */

type AnyRecord = Record<string, unknown>;

const asRecord = (v: unknown): AnyRecord =>
  v && typeof v === "object" ? (v as AnyRecord) : {};

function unwrapList<T>(data: unknown, keys: string[]): T[] {
  if (Array.isArray(data)) return data as T[];
  const rec = asRecord(data);
  for (const key of [...keys, "data", "items", "results"]) {
    if (Array.isArray(rec[key])) return rec[key] as T[];
  }
  return [];
}

function unwrapOne<T>(data: unknown, keys: string[]): T {
  const rec = asRecord(data);
  for (const key of [...keys, "data"]) {
    const v = rec[key];
    if (v && typeof v === "object" && !Array.isArray(v)) return v as T;
  }
  return data as T;
}

/** Human-readable error text from an axios failure. */
export function apiError(err: unknown, fallback = "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।"): string {
  const rec = asRecord(err);
  const response = asRecord(rec.response);
  const data = asRecord(response.data);
  if (typeof data.message === "string" && data.message) return data.message;
  if (typeof data.error === "string" && data.error) return data.error;
  if (response.status === 401 || response.status === 403)
    return "লগইন সেশন শেষ হয়ে গেছে। আবার লগইন করে চেষ্টা করুন।";
  return fallback;
}

/* ------------------------------- Blogs ------------------------------- */

export type BlogPayload = Omit<Blog, "_id" | "id" | "slug" | "views" | "createdAt" | "updatedAt">;

export const blogApi = {
  async listAdmin(): Promise<Blog[]> {
    const { data } = await axiosSecure.get("/blogs/admin/all");
    return unwrapList<Blog>(data, ["blogs"]);
  },
  async getAdmin(id: string): Promise<Blog> {
    const { data } = await axiosSecure.get(`/blogs/admin/${id}`);
    return unwrapOne<Blog>(data, ["blog"]);
  },
  async create(payload: BlogPayload): Promise<Blog> {
    const { data } = await axiosSecure.post("/blogs", payload);
    return unwrapOne<Blog>(data, ["blog"]);
  },
  async update(id: string, payload: BlogPayload): Promise<Blog> {
    const { data } = await axiosSecure.put(`/blogs/${id}`, payload);
    return unwrapOne<Blog>(data, ["blog"]);
  },
  async remove(id: string): Promise<void> {
    await axiosSecure.delete(`/blogs/${id}`);
  },
};

/* ------------------------------- News -------------------------------- */

export type NewsPayload = Omit<News, "_id" | "id" | "slug" | "views" | "createdAt" | "updatedAt">;

export const newsApi = {
  async listAdmin(): Promise<News[]> {
    const { data } = await axiosSecure.get("/news/admin/all");
    return unwrapList<News>(data, ["news", "newsList"]);
  },
  async getAdmin(id: string): Promise<News> {
    const { data } = await axiosSecure.get(`/news/admin/${id}`);
    return unwrapOne<News>(data, ["news", "singleNews"]);
  },
  async create(payload: NewsPayload): Promise<News> {
    const { data } = await axiosSecure.post("/news", payload);
    return unwrapOne<News>(data, ["news", "singleNews"]);
  },
  async update(id: string, payload: NewsPayload): Promise<News> {
    const { data } = await axiosSecure.put(`/news/${id}`, payload);
    return unwrapOne<News>(data, ["news", "singleNews"]);
  },
  async remove(id: string): Promise<void> {
    await axiosSecure.delete(`/news/${id}`);
  },
};

/* ---------------------------- Associates ----------------------------- */
/* Existing endpoints, unchanged (see header note). */

export type AssociatePayload = Omit<AssociatesInterface, "_id">;

export const associateApi = {
  async list(): Promise<AssociatesInterface[]> {
    const { data } = await axiosPublic.get("/associates");
    return unwrapList<AssociatesInterface>(data, ["associates"]);
  },
  async create(payload: AssociatePayload): Promise<AssociatesInterface> {
    const { data } = await axiosSecure.post("/associates/create-associate", payload);
    return unwrapOne<AssociatesInterface>(data, ["associate"]);
  },
  async update(id: string, payload: AssociatePayload): Promise<AssociatesInterface> {
    const { data } = await axiosSecure.put(`/associates/update-associate/${id}`, payload);
    return unwrapOne<AssociatesInterface>(data, ["associate"]);
  },
  async remove(id: string): Promise<void> {
    await axiosSecure.delete(`/associates/delete-associate/${id}`);
  },
};

/* ----------------------------- Messages ------------------------------ */

export const contactApi = {
  async list(): Promise<ContactMessage[]> {
    const { data } = await axiosSecure.get("/contact", { params: { limit: 100 } });
    return unwrapList<ContactMessage>(data, ["messages", "contacts"]);
  },
  async unreadCount(): Promise<number> {
    const { data } = await axiosSecure.get("/contact/unread-count");
    const rec = asRecord(data);
    const n = rec.count ?? rec.unreadCount ?? rec.total ?? asRecord(rec.data).count;
    return typeof n === "number" ? n : Number(n) || 0;
  },
  async markRead(id: string): Promise<void> {
    try {
      await axiosSecure.patch(`/contact/${id}/read`);
    } catch (err) {
      // Redesign-package backend exposed PATCH /contact/:id/status instead.
      // Fall back once so the inbox works against either backend.
      const status = asRecord(asRecord(err).response).status;
      if (status === 404 || status === 405) {
        await axiosSecure.patch(`/contact/${id}/status`, { status: "read" });
        return;
      }
      throw err;
    }
  },
  async remove(id: string): Promise<void> {
    await axiosSecure.delete(`/contact/${id}`);
  },
};

/* ----------------------------- Visitors ------------------------------ */

export const statsApi = {
  /** Total visitor count. Accepts { totalVisitors } | { count } | { visitors }. */
  async visitors(): Promise<number> {
    const { data } = await axiosPublic.get("/stats/visitors");
    const rec = asRecord(data);
    const n = rec.totalVisitors ?? rec.count ?? rec.visitors ?? rec.total;
    return typeof n === "number" ? n : Number(n) || 0;
  },
  /** Increment once (public page load). Returns new total if provided. */
  async recordVisitorView(): Promise<number | null> {
    const { data } = await axiosPublic.post("/stats/visitors/view");
    const rec = asRecord(data);
    const n = rec.totalVisitors ?? rec.count ?? rec.visitors ?? rec.total;
    return typeof n === "number" ? n : null;
  },
  /** Increment a blog's view counter (public blog detail page). */
  async recordBlogView(slug: string): Promise<void> {
    await axiosPublic.post(`/blogs/${encodeURIComponent(slug)}/view`);
  },
};
