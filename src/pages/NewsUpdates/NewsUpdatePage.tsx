import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Search, ArrowRight, CalendarDays } from "lucide-react";
import { useGetNews } from "@/hooks/useGetNews";
import BlogsPageLoading from "@/components/ui/Loadings/BlogsPageLoading";
import Reveal from "../../components/redesign/Reveal";
import TiltCard from "../../components/redesign/TiltCard";
import SEO from "@/components/SEO";

/* Redesign (Part C): navy #0b1220 / gold #dbb671, rd- classes.
   Data unchanged: useGetNews() -> GET {VITE_baseURL}/news.
   News model has NO category field, so search only (no category chips). */

const stripHtml = (html: unknown): string =>
  typeof html === "string" ? html.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim() : "";

export default function NewsUpdatePage() {
  const { t, i18n } = useTranslation();
  const bn = i18n.language?.startsWith("bn");
  const tr = (key: string, en: string, bnText: string) =>
    t(key, { defaultValue: bn ? bnText : en });

  const { news, loading, error } = useGetNews();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return news ?? [];
    return (news ?? []).filter((n) =>
      [n.title, n.author, stripHtml(n.content)].join(" ").toLowerCase().includes(q),
    );
  }, [news, query]);

  return (
    <section className="rd-page bg-white">
      <SEO
        title={`${t("page_title_news")} | Adv Prince`}
        description={tr(
          "rd_news_desc",
          "The latest news and important updates from the courts, law and judiciary.",
          "আদালত, আইন ও বিচার বিভাগের সর্বশেষ খবর ও গুরুত্বপূর্ণ আপডেট।",
        )}
        image=""
        url="https://www.advprince.com/news"
      />

      {/* ---------- Banner ---------- */}
      <div className="rd-banner relative overflow-hidden bg-[#0b1220] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(760px_380px_at_86%_0%,rgba(219,182,113,0.20),transparent_60%)]" />
        <div className="rd-wrap relative py-16 md:py-20">
          <nav className="rd-crumb mb-4 text-sm text-white/70">
            <Link to="/" className="transition hover:text-[#dbb671]">
              {t("nav_home")}
            </Link>
            <span className="mx-2">/</span>
            <b className="font-semibold text-[#dbb671]">{t("page_title_news")}</b>
          </nav>
          <h1 className="rd-banner-title text-4xl font-extrabold leading-tight md:text-5xl">
            {t("page_title_news")}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">
            {tr(
              "rd_news_desc",
              "The latest news and important updates from the courts, law and judiciary.",
              "আদালত, আইন ও বিচার বিভাগের সর্বশেষ খবর ও গুরুত্বপূর্ণ আপডেট।",
            )}
          </p>
          <div className="rd-rule mt-7 h-[3px] w-[86px] rounded bg-gradient-to-r from-[#dbb671] to-transparent" />
        </div>
      </div>

      <div className="rd-wrap py-12 md:py-16">
        <Reveal>
          <div className="rd-toolbar mb-10 flex flex-wrap items-center gap-4">
            <label className="rd-search-box relative min-w-[260px] flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#c49a4a]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr(
                  "rd_news_search_placeholder",
                  "Search news…",
                  "নিউজ খুঁজুন...",
                )}
                className="w-full rounded-full border-[1.5px] border-[#e7e0cf] bg-[#fffdf8] py-3 pl-12 pr-5 text-base text-[#1c2433] outline-none transition focus:border-[#dbb671] focus:ring-2 focus:ring-[#dbb671]/40"
              />
            </label>
            {!loading && (
              <span className="rd-result-count text-[15px] text-[#5b6472]">
                {filtered.length}{" "}
                {tr("rd_news_count_suffix", "news item(s) found", "টি নিউজ পাওয়া গেছে")}
              </span>
            )}
          </div>
        </Reveal>

        {loading ? (
          <BlogsPageLoading />
        ) : error ? (
          <div className="rd-empty rounded-[22px] border-[1.5px] border-dashed border-[#e7e0cf] px-5 py-16 text-center text-[17px] text-[#5b6472]">
            {tr(
              "rd_news_error",
              "Could not load news right now. Please try again shortly.",
              "এই মুহূর্তে নিউজ লোড করা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।",
            )}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rd-empty rounded-[22px] border-[1.5px] border-dashed border-[#e7e0cf] px-5 py-16 text-center text-[17px] text-[#5b6472]">
            {tr(
              "rd_news_empty",
              "Sorry, no news matched your search. Try a different word.",
              "দুঃখিত, এই খোঁজে কোনো নিউজ পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।",
            )}
          </div>
        ) : (
          <div className="rd-grid3 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
            {filtered.map((item, i) => {
              const excerpt = stripHtml(item.content).slice(0, 140);
              return (
                <Reveal key={item._id ?? item.slug ?? i} delay={(i % 3) * 0.08}>
                  <TiltCard className="h-full">
                    <article className="rd-blog-card group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#e7e0cf] bg-white transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_28px_55px_rgba(11,18,32,0.16)]">
                      <Link
                        to={`/news/${item.slug || item._id || ""}`}
                        className="relative block overflow-hidden"
                      >
                        {item.image?.url ? (
                          <img
                            src={item.image.url}
                            alt={item.title}
                            loading="lazy"
                            className="h-[205px] w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="h-[205px] w-full bg-[radial-gradient(420px_240px_at_80%_0%,rgba(219,182,113,0.35),transparent_62%),linear-gradient(155deg,#111827,#16233d)]" />
                        )}
                        <span className="absolute left-3.5 top-3.5 rounded-full border border-[#dbb671]/60 bg-[#0b1220]/90 px-3.5 py-1 text-[13px] font-bold text-[#dbb671] backdrop-blur">
                          {tr("rd_news_badge", "News", "নিউজ")}
                        </span>
                      </Link>
                      <div className="rd-blog-body flex flex-1 flex-col p-6">
                        <p className="rd-blog-date mb-2 flex items-center gap-1.5 text-sm font-bold text-[#c49a4a]">
                          <CalendarDays className="h-4 w-4" /> {item.date}
                        </p>
                        <h2 className="bangla text-xl font-bold leading-snug text-[#1c2433]">
                          <Link
                            to={`/news/${item.slug || item._id || ""}`}
                            className="transition hover:text-[#c49a4a]"
                          >
                            {item.title}
                          </Link>
                        </h2>
                        {excerpt && (
                          <p className="bangla mt-2.5 line-clamp-2 text-[14.5px] leading-relaxed text-[#5b6472]">
                            {excerpt}…
                          </p>
                        )}
                        <Link
                          to={`/news/${item.slug || item._id || ""}`}
                          className="rd-more mt-auto inline-flex items-center gap-2 pt-4 font-bold text-[#c49a4a] transition hover:text-[#1c2433]"
                        >
                          {tr("rd_read_more", "Read more", "বিস্তারিত পড়ুন")}
                          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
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
