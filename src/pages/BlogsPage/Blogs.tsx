import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Search, ArrowRight, CalendarDays } from "lucide-react";
import { useGetBlogs } from "../../hooks/useGetBlogs";
import BlogsPageLoading from "@/components/ui/Loadings/BlogsPageLoading";
import Reveal from "../../components/redesign/Reveal";
import TiltCard from "../../components/redesign/TiltCard";
import SEO from "@/components/SEO";

/* Redesign (Part C): navy #0b1220 / gold #dbb671, rd- classes.
   Data source unchanged: useGetBlogs() -> GET {VITE_baseURL}/blogs.
   Blog.category exists in the model, so search + category filter are real. */

const stripHtml = (html: unknown): string =>
  typeof html === "string"
    ? html
        .replace(/<[^>]*>?/gm, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";

export default function Blogs() {
  const { t, i18n } = useTranslation();
  const bn = i18n.language?.startsWith("bn");
  const tr = (key: string, en: string, bnText: string) =>
    t(key, { defaultValue: bn ? bnText : en });

  const { blogs, loading, error } = useGetBlogs();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("__all__");

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          (blogs ?? [])
            .map((b) => b.category?.trim())
            .filter(Boolean) as string[],
        ),
      ),
    [blogs],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (blogs ?? []).filter((b) => {
      if (category !== "__all__" && b.category !== category) return false;
      if (!q) return true;
      return [b.title, b.category, b.author, stripHtml(b.content)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [blogs, query, category]);

  return (
    <section className="bg-white rd-page">
      <SEO
        title={`${t("page_title_blogs")} | Adv Prince`}
        description={tr(
          "rd_blogs_desc",
          "Expert legal articles on cyber law, land and property, marriage and divorce, and more.",
          "সাইবার আইন, জমি ও সম্পত্তি, বিবাহ ও তালাকসহ নানা বিষয়ে আমাদের বিশেষজ্ঞ নিবন্ধ।",
        )}
        image=""
        url="https://www.advprince.com/blogs"
      />

      {/* ---------- Banner ---------- */}
      <div className="rd-banner relative overflow-hidden bg-[#0b1220] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(760px_380px_at_86%_0%,rgba(219,182,113,0.20),transparent_60%)]" />
        <div className="relative py-16 rd-wrap md:py-20">
          <nav className="mb-4 text-sm rd-crumb text-white/70">
            <Link to="/" className="transition hover:text-[#dbb671]">
              {t("nav_home")}
            </Link>
            <span className="mx-2">/</span>
            <b className="font-semibold text-[#dbb671]">
              {t("page_title_blogs")}
            </b>
          </nav>
          <h1 className="text-4xl font-extrabold leading-tight rd-banner-title md:text-5xl">
            {t("page_title_blogs")}
          </h1>
          <p className="max-w-2xl mt-4 text-base leading-relaxed text-white/75 md:text-lg">
            {tr(
              "rd_blogs_desc",
              "Expert legal articles on cyber law, land and property, marriage and divorce, and more.",
              "সাইবার আইন, জমি ও সম্পত্তি, বিবাহ ও তালাকসহ নানা বিষয়ে আমাদের বিশেষজ্ঞ নিবন্ধ।",
            )}
          </p>
          <div className="rd-rule mt-7 h-[3px] w-[86px] rounded bg-gradient-to-r from-[#dbb671] to-transparent" />
        </div>
      </div>

      <div className="py-12 rd-wrap md:py-16">
        {/* ---------- Toolbar: search + result count ---------- */}
        <Reveal>
          <div className="flex flex-wrap items-center gap-4 mb-6 rd-toolbar">
            <label className="rd-search-box relative min-w-[260px] flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#c49a4a]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr(
                  "rd_blogs_search_placeholder",
                  "Search blogs… e.g. divorce, cyber, land",
                  "ব্লগ খুঁজুন... যেমন: তালাক, সাইবার, জমি",
                )}
                className="w-full rounded-full border-[1.5px] border-[#e7e0cf] bg-[#fffdf8] py-3 pl-12 pr-5 text-base text-[#1c2433] outline-none transition focus:border-[#dbb671] focus:ring-2 focus:ring-[#dbb671]/40"
              />
            </label>
            {!loading && (
              <span className="rd-result-count text-[15px] text-[#5b6472]">
                {filtered.length}{" "}
                {tr(
                  "rd_blogs_count_suffix",
                  "article(s) found",
                  "টি ব্লগ পাওয়া গেছে",
                )}
              </span>
            )}
          </div>

          {/* ---------- Category chips (from real blog.category values) ---------- */}
          {categories.length > 0 && (
            <div className="rd-cat-chips mb-10 flex flex-wrap gap-2.5">
              {["__all__", ...categories].map((c) => {
                const on = category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rd-cat-chip rounded-full border-[1.5px] px-[18px] py-2 text-[15px] font-semibold transition hover:-translate-y-0.5 ${
                      on
                        ? "border-transparent bg-gradient-to-br from-[#dbb671] to-[#c49a4a] text-[#141a26] shadow-[0_10px_24px_rgba(219,182,113,0.4)]"
                        : "border-[#e7e0cf] bg-white text-[#1c2433] hover:border-[#dbb671]"
                    }`}
                  >
                    {c === "__all__" ? tr("rd_all_categories", "All", "সব") : c}
                  </button>
                );
              })}
            </div>
          )}
        </Reveal>

        {/* ---------- States ---------- */}
        {loading ? (
          <BlogsPageLoading />
        ) : error ? (
          <div className="rd-empty rounded-[22px] border-[1.5px] border-dashed border-[#e7e0cf] px-5 py-16 text-center text-[17px] text-[#5b6472]">
            {tr(
              "rd_blogs_error",
              "Could not load blogs right now. Please try again shortly.",
              "এই মুহূর্তে ব্লগ লোড করা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।",
            )}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rd-empty rounded-[22px] border-[1.5px] border-dashed border-[#e7e0cf] px-5 py-16 text-center text-[17px] text-[#5b6472]">
            {tr(
              "rd_blogs_empty",
              "Sorry, no blog matched your search. Try a different word.",
              "দুঃখিত, এই খোঁজে কোনো ব্লগ পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।",
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 rd-grid3 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
            {filtered.map((blog, i) => {
              const excerpt = stripHtml(blog.content).slice(0, 140);
              return (
                <Reveal key={blog._id ?? blog.slug ?? i} delay={(i % 3) * 0.08}>
                  <TiltCard className="h-full">
                    <article className="rd-blog-card group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#e7e0cf] bg-white transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_28px_55px_rgba(11,18,32,0.16)]">
                      <Link
                        to={`/blogs/${blog.slug || blog._id || ""}`}
                        className="relative block overflow-hidden"
                      >
                        {blog.image?.url ? (
                          <img
                            src={blog.image.url}
                            alt={blog.title}
                            loading="lazy"
                            className="h-[205px] w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="h-[205px] w-full bg-[radial-gradient(420px_240px_at_80%_0%,rgba(219,182,113,0.35),transparent_62%),linear-gradient(155deg,#111827,#16233d)]" />
                        )}
                        {blog.category && (
                          <span className="rd-blog-cat absolute left-3.5 top-3.5 rounded-full border border-[#dbb671]/60 bg-[#0b1220]/90 px-3.5 py-1 text-[13px] font-bold text-[#dbb671] backdrop-blur">
                            {blog.category}
                          </span>
                        )}
                      </Link>
                      <div className="flex flex-col flex-1 p-6 rd-blog-body">
                        <p className="rd-blog-date mb-2 flex items-center gap-1.5 text-sm font-bold text-[#c49a4a]">
                          <CalendarDays className="w-4 h-4" /> {blog.date}
                        </p>
                        <h2 className="bangla text-xl font-bold leading-snug text-[#1c2433]">
                          <Link
                            to={`/blogs/${blog.slug || blog._id || ""}`}
                            className="transition hover:text-[#c49a4a]"
                          >
                            {blog.title}
                          </Link>
                        </h2>
                        {excerpt && (
                          <p className="bangla mt-2.5 line-clamp-2 text-[14.5px] leading-relaxed text-[#5b6472]">
                            {excerpt}…
                          </p>
                        )}
                        <Link
                          to={`/blogs/${blog.slug || blog._id || ""}`}
                          className="rd-more mt-auto inline-flex items-center gap-2 pt-4 font-bold text-[#c49a4a] transition hover:text-[#1c2433]"
                        >
                          {tr("rd_read_more", "Read more", "বিস্তারিত পড়ুন")}
                          <ArrowRight className="w-4 h-4 transition group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </article>
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
