import { useEffect } from "react";
import { axiosPublic } from "@/utils/axiosInstance";

/*
 * useBlogView(slug) — count one public view per blog per browser
 * session: POST /api/blogs/:slug/view (axios baseURL already has /api).
 * sessionStorage guard stops React StrictMode double-effects and
 * back/forward revisits in the same session from double-counting.
 * Failures are silent — a view counter must never break reading.
 */
export function useBlogView(slug: string | undefined | null): void {
  useEffect(() => {
    if (!slug) return;
    const key = `blog-viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage unavailable (private mode): still count once per mount */
    }
    axiosPublic
      .post(`/blogs/${encodeURIComponent(slug)}/view`)
      .catch(() => undefined);
  }, [slug]);
}

export default useBlogView;
